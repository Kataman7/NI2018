import { z } from 'zod';
const schema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(3000),
  DATABASE_URL: z.url().startsWith('postgresql://'),
  JWT_ACCESS_SECRET: z.string().min(32),
  FRONTEND_URL: z.url(),
});
const parsed = schema.safeParse(process.env);
if (!parsed.success) throw new Error(`Invalid environment fields: ${parsed.error.issues.map(i => i.path.join('.')).join(', ')}`);
export const config = parsed.data;
