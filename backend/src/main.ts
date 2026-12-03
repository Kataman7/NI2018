import { createApp } from './bootstrap';
import { config } from './config';
void createApp().then(({ app }) => app.listen(config.PORT, '127.0.0.1')).catch(() => { console.error('Backend startup failed. Check configuration and database readiness.'); process.exitCode = 1; });
