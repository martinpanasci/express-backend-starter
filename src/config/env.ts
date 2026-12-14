import { config } from 'dotenv';
import { z } from 'zod';
config({ quiet: true });

const flag = z.enum(['true', 'false']).transform((value) => value === 'true');
const origin = z
  .url({ protocol: /^https?$/ })
  .refine((value) => URL.parse(value)?.origin === value);
const schema = z.object({
  NODE_ENV: z
    .enum(['development', 'test', 'production'])
    .default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(3000),
  DATABASE_URL: z
    .url({ protocol: /^postgres(ql)?$/ })
    .refine((value) => Boolean(URL.parse(value)?.hostname)),
  CORS_ORIGINS: z
    .string()
    .default('')
    .transform((value) =>
      value.trim() ? value.split(',').map((item) => item.trim()) : [],
    )
    .pipe(z.array(origin)),
  LOG_LEVEL: z
    .enum(['trace', 'debug', 'info', 'warn', 'error', 'fatal', 'silent'])
    .default('info'),
  SWAGGER_ENABLED: flag.optional(),
  RATE_LIMIT_WINDOW_MS: z.coerce
    .number()
    .int()
    .positive()
    .max(2147483647)
    .default(900000),
  RATE_LIMIT_MAX_REQUESTS: z.coerce.number().int().positive().default(100),
  TRUST_PROXY: flag.default(false),
});
const result = schema.safeParse(process.env);
if (!result.success)
  throw new Error(
    'Invalid environment: ' +
      Object.keys(z.flattenError(result.error).fieldErrors).join(', '),
  );
export const env = {
  ...result.data,
  SWAGGER_ENABLED:
    result.data.SWAGGER_ENABLED ?? result.data.NODE_ENV !== 'production',
};
