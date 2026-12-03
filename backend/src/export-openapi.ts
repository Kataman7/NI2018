import { writeFileSync } from 'node:fs';
import { createApp } from './bootstrap';
void createApp().then(async ({ app, document }) => { writeFileSync('../docs/openapi.json', JSON.stringify(document, null, 2) + '\n'); await app.close(); });
