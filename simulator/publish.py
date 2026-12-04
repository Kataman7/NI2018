"""Publish deterministic, explicitly simulated device telemetry to HiveMQ."""
import argparse
from datetime import datetime, timezone
import json
import os
from pathlib import Path
from queue import Empty, Queue
import ssl
import time
from uuid import uuid4

import paho.mqtt.client as mqtt


def settings(file):
    loaded = {}
    if file:
        credentials_dir = Path(__file__).resolve().parent.parent / ".hivemq"
        path = Path(file).resolve()
        if path.parent != credentials_dir or not path.match("device-*.env"):
            raise ValueError("Use a generated .hivemq/device-*.env file or an empty --env-file with exported MQTT settings.")
        loaded = dict(line.split("=", 1) for line in path.read_text(encoding="utf-8").splitlines() if "=" in line)
    return {**loaded, **os.environ}


def coordinate(value):
    try:
        latitude, longitude = map(float, value.split(","))
        if -90 <= latitude <= 90 and -180 <= longitude <= 180:
            return latitude, longitude
    except ValueError:
        pass
    raise argparse.ArgumentTypeError("Use latitude,longitude in decimal degrees.")


def messages(index, total, start, destination, scenario):
    ratio = index / total
    latitude, longitude = [round(a + ((b - a) * ratio), 6) for a, b in zip(start, destination)]
    return [
        ("POSITION", {"latitude": latitude, "longitude": longitude, "accuracyMeters": 8}),
        ("HEALTH", {"heartRateBpm": 166 if scenario == "high-heart-rate" else 83, "bodyTemperatureC": 37.1}),
        ("WEATHER", {"temperatureC": 44 if scenario == "heat" else 25, "humidityPercent": 42, "windKph": 12}),
        ("STEPS", {"cumulativeSteps": index * 560}),
        ("STATUS", {"batteryPercent": 78, "fuelPercent": 8 if scenario == "low-fuel" else 65, "operational": True, "robotState": "READY"}),
    ]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--env-file", default=".hivemq/device-demo-rig.env")
    parser.add_argument("--scenario", choices=["normal", "heat", "high-heart-rate", "low-fuel", "disconnect"], default="normal")
    parser.add_argument("--start", type=coordinate, default=(36.806, 10.166))
    parser.add_argument("--destination", type=coordinate, default=(36.815, 10.194))
    parser.add_argument("--count", type=int, default=12, help="Samples spanning the route; at least two")
    parser.add_argument("--interval", type=float, default=5, help="Seconds between samples")
    parser.add_argument("--replay-first", action="store_true", help="Verify the same application receipt after resending the first event")
    args = parser.parse_args()
    if not 2 <= args.count <= 1000 or not 0 <= args.interval <= 3600:
        parser.error("Use 2–1000 samples and an interval of 0–3600 seconds.")
    try:
        env = settings(args.env_file)
    except (OSError, ValueError) as error:
        parser.error(str(error))
    device = env["MQTT_DEVICE_ID"]
    host = env.get("MQTT_HOST", "127.0.0.1")
    tls = env.get("MQTT_TLS") == "1"
    if not tls and host not in {"localhost", "127.0.0.1", "::1"}:
        parser.error("Remote brokers require MQTT_TLS=1.")
    topic = f"explorer/v1/devices/{device}"
    receipts = Queue()
    subscription = Queue()
    client = mqtt.Client(mqtt.CallbackAPIVersion.VERSION2, client_id=f"sim-{device}-{uuid4().hex[:8]}", protocol=mqtt.MQTTv5)
    client.username_pw_set(device, env["MQTT_DEVICE_PASSWORD"])
    if tls:
        client.tls_set(ca_certs=env.get("MQTT_CA_FILE"), cert_reqs=ssl.CERT_REQUIRED, tls_version=ssl.PROTOCOL_TLS_CLIENT)
        client.tls_insecure_set(False)
    client.on_connect = lambda c, _u, _f, reason, _p: c.subscribe(topic + "/receipt", qos=1) if not reason.is_failure else subscription.put(False)
    client.on_subscribe = lambda _c, _u, _id, codes, _p: subscription.put(bool(codes) and not codes[0].is_failure)

    def receive(_client, _user, message):
        try:
            receipt = json.loads(message.payload)
            if isinstance(receipt, dict):
                receipts.put(receipt)
        except ValueError:
            pass

    client.on_message = receive
    client.connect(host, int(env.get("MQTT_PORT", "8883" if tls else "1883")), keepalive=20)
    client.loop_start()

    def publish(event):
        for _ in range(3):
            info = client.publish(topic + "/telemetry", json.dumps(event), qos=1, retain=False)
            try:
                info.wait_for_publish(timeout=3)
            except RuntimeError:
                time.sleep(1)
                continue
            until = time.monotonic() + 5
            while time.monotonic() < until:
                try:
                    receipt = receipts.get(timeout=max(0, until - time.monotonic()))
                except Empty:
                    break
                if receipt.get("eventId") == event["eventId"]:
                    if receipt.get("status") != "accepted":
                        raise RuntimeError(f"Event rejected: {receipt.get('reason', 'unknown')}")
                    return
        raise RuntimeError("No database receipt after three attempts.")

    try:
        if not subscription.get(timeout=12):
            raise RuntimeError("Broker rejected the simulator's receipt subscription.")
        for index in range(args.count):
            for kind, data in messages(index, args.count - 1, args.start, args.destination, args.scenario):
                event = {"version": 1, "deviceId": device, "eventId": str(uuid4()), "kind": kind,
                         "observedAt": datetime.now(timezone.utc).isoformat(timespec="milliseconds"), "data": data}
                publish(event)
                if args.replay_first and index == 0 and kind == "POSITION":
                    publish(event)
            print(f"SIMULATED sample {index + 1}/{args.count} persisted.")
            if args.scenario == "disconnect":
                print("Simulator disconnected. The last readings remain available and age into stale/offline states.")
                break
            if index < args.count - 1:
                time.sleep(args.interval)
    finally:
        client.disconnect()
        client.loop_stop()


if __name__ == "__main__":
    main()
