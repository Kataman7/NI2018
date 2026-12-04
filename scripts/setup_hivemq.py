"""Prepare the untracked, loopback-only HiveMQ development broker."""
import argparse
import hashlib
import io
from pathlib import Path, PurePosixPath
import re
import secrets
import urllib.request
from xml.etree import ElementTree as ET
import zipfile

ROOT = Path(__file__).resolve().parent.parent / ".hivemq"
VERSION = "4.6.20"
SHA256 = "339f5a7372c3c127687be715fb4937fa6548e9f6f286b569795420e2e57738f7"
TOPIC = "explorer/v1/devices"


def write_private(path, content):
    path.write_text(content, encoding="utf-8")
    path.chmod(0o600)


def extension_dir():
    ROOT.mkdir(mode=0o700, exist_ok=True)
    ROOT.chmod(0o700)
    extensions = ROOT / "extensions"
    extensions.mkdir(parents=True, exist_ok=True)
    extensions.chmod(0o755)
    matches = list(extensions.glob(f"*/hivemq-file-rbac-extension-{VERSION}.jar"))
    if not matches:
        url = f"https://github.com/hivemq/hivemq-file-rbac-extension/releases/download/{VERSION}/hivemq-file-rbac-extension-{VERSION}.zip"
        with urllib.request.urlopen(url, timeout=45) as response:
            archive = response.read(16_000_000)
        if hashlib.sha256(archive).hexdigest() != SHA256:
            raise SystemExit("HiveMQ extension archive checksum mismatch.")
        with zipfile.ZipFile(io.BytesIO(archive)) as package:
            for member in package.infolist():
                parts = PurePosixPath(member.filename)
                if parts.is_absolute() or ".." in parts.parts or "\\" in member.filename:
                    raise SystemExit("Unsafe file in HiveMQ extension archive.")
            package.extractall(extensions)
        matches = list(extensions.glob(f"*/hivemq-file-rbac-extension-{VERSION}.jar"))
    if len(matches) != 1:
        raise SystemExit("Expected a single HiveMQ File RBAC extension.")
    matches[0].parent.chmod(0o755)
    matches[0].chmod(0o644)
    matches[0].with_name("hivemq-extension.xml").chmod(0o644)
    return matches[0].parent


def env_file(path):
    if not path.exists():
        return {}
    return dict(line.split("=", 1) for line in path.read_text(encoding="utf-8").splitlines() if "=" in line)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--device", action="append", default=[], help="Add one broker identity; matches the registered device ID")
    parser.add_argument("--port", type=int, default=1883)
    args = parser.parse_args()
    if not 1 <= args.port <= 65535:
        parser.error("Invalid port.")
    for device in args.device:
        if not re.fullmatch(r"[a-z0-9][a-z0-9-]{0,62}", device) or device == "explorer-backend":
            parser.error("Invalid device ID.")
    extension = extension_dir()
    backend_file = ROOT / "backend.env"
    backend = env_file(backend_file)
    backend_password = backend.get("MQTT_PASSWORD") or secrets.token_urlsafe(24)
    write_private(backend_file, f"MQTT_URL=mqtt://127.0.0.1:{args.port}\nMQTT_USERNAME=explorer-backend\nMQTT_PASSWORD={backend_password}\n")
    devices = {"demo-rig", *args.device}
    for file in ROOT.glob("device-*.env"):
        devices.add(file.stem.removeprefix("device-"))

    rbac = ET.Element("file-rbac")
    users = ET.SubElement(rbac, "users")
    roles = ET.SubElement(rbac, "roles")

    def user(username, password, role):
        node = ET.SubElement(users, "user")
        ET.SubElement(node, "name").text = username
        ET.SubElement(node, "password").text = password
        ET.SubElement(ET.SubElement(node, "roles"), "id").text = role

    def role(name, publish, subscribe):
        node = ET.SubElement(roles, "role")
        ET.SubElement(node, "id").text = name
        permissions = ET.SubElement(node, "permissions")
        for activity, topic in (("PUBLISH", publish), ("SUBSCRIBE", subscribe)):
            permission = ET.SubElement(permissions, "permission")
            ET.SubElement(permission, "topic").text = topic
            ET.SubElement(permission, "activity").text = activity
            if activity == "PUBLISH":
                ET.SubElement(permission, "retain").text = "NOT_RETAINED"

    user("explorer-backend", backend_password, "backend")
    role("backend", f"{TOPIC}/+/receipt", f"{TOPIC}/+/telemetry")
    role("device", TOPIC + '/${{username}}/telemetry', TOPIC + '/${{username}}/receipt')
    for name in sorted(devices):
        file = ROOT / f"device-{name}.env"
        password = env_file(file).get("MQTT_DEVICE_PASSWORD") or secrets.token_urlsafe(24)
        write_private(file, f"MQTT_HOST=127.0.0.1\nMQTT_PORT={args.port}\nMQTT_DEVICE_ID={name}\nMQTT_DEVICE_PASSWORD={password}\n")
        user(name, password, "device")

    conf = extension / "conf"
    conf.mkdir(exist_ok=True)
    conf.chmod(0o755)
    config = ET.Element("extension-configuration")
    ET.SubElement(config, "credentials-reload-interval").text = "60"
    ET.SubElement(config, "password-type").text = "PLAIN"
    for filename, content in (("config.xml", config), ("credentials.xml", rbac)):
        ET.indent(content)
        path = conf / filename
        write_private(path, ET.tostring(content, encoding="unicode"))
        # The broker reads the mounted files as UID 10000. ROOT stays private on the host.
        path.chmod(0o644)
    print("HiveMQ extension and scoped local identities prepared in .hivemq.")


if __name__ == "__main__":
    main()
