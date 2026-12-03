import { z } from 'zod';
const schema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(3000),
  DATABASE_URL: z.url().startsWith('postgresql://'),
  JWT_ACCESS_SECRET: z.string().min(32),
  FRONTEND_URL: z.url(),
  FRONTEND_TUNNEL_URL: z.url().startsWith('https://').transform(value => new URL(value).origin).optional(),
});
const parsed = schema.safeParse(process.env);
if (!parsed.success) throw new Error(`Invalid environment fields: ${parsed.error.issues.map(i => i.path.join('.')).join(', ')}`);
export const config = parsed.data;
export const frontendOrigins = [config.FRONTEND_URL, ...(config.FRONTEND_TUNNEL_URL ? [config.FRONTEND_TUNNEL_URL] : [])];
