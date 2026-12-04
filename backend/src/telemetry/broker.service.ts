import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { connect, type MqttClient } from 'mqtt';
import { config } from '../config';
import { decodeTelemetry, telemetryRoot } from './contract';
import { TelemetryService } from './telemetry.service';

@Injectable()
export class BrokerService implements OnModuleInit, OnModuleDestroy {
  private client?: MqttClient;
  private readonly logger = new Logger(BrokerService.name);

  constructor(private telemetry: TelemetryService) {}

  onModuleInit() {
    const { MQTT_URL, MQTT_USERNAME, MQTT_PASSWORD } = config;
    if (!MQTT_URL) return;
    const client = connect(MQTT_URL, {
      protocolVersion: 5, username: MQTT_USERNAME, password: MQTT_PASSWORD,
      reconnectPeriod: 3000, connectTimeout: 8000, queueQoSZero: false,
      properties: { receiveMaximum: 8, maximumPacketSize: 16384 },
    });
    this.client = client;
    client.on('connect', () => {
      client.subscribe(telemetryRoot + '/+/telemetry', { qos: 1, rap: true, rh: 2 }, (error, grants) => {
        if (error || grants?.[0]?.qos !== 1) this.logger.error('Telemetry subscription rejected');
      });
    });
    client.on('error', () => this.logger.warn('MQTT connection unavailable'));
    client.handleMessage = (packet, done) => {
      const payload = typeof packet.payload === 'string' ? Buffer.from(packet.payload) : packet.payload;
      this.process(packet.topic, payload, packet.retain ?? false, packet.qos).catch(() => {
        this.logger.warn('Telemetry could not be persisted; device may retry the event');
      }).finally(() => done());
    };
  }

  private async process(topic: string, payload: Buffer, retained: boolean, qos: number) {
    const match = /^explorer\/v1\/devices\/([a-z0-9][a-z0-9-]{0,62})\/telemetry$/.exec(topic);
    if (retained || qos !== 1 || !match?.[1]) return;
    const deviceId = match[1];
    const event = decodeTelemetry(payload, deviceId);
    if (!event) return;
    const receipt = await this.telemetry.ingest(event.message, event.observedAt);
    if (this.client?.connected) {
      this.client.publish(`${telemetryRoot}/${deviceId}/receipt`, JSON.stringify(receipt), { qos: 1, retain: false });
    }
  }

  async onModuleDestroy() { await this.client?.endAsync(true); }
}
