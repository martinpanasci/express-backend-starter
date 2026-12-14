import { existsSync } from 'node:fs';
import { env } from 'node:process';

if (
  existsSync('.git') &&
  !env.CI &&
  env.NODE_ENV !== 'production' &&
  env.HUSKY !== '0'
) {
  const { default: husky } = await import('husky');
  const error = husky();
  if (error) throw new Error(error);
}
