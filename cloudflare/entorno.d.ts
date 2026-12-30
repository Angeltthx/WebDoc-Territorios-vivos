// Lo que Cloudflare le entrega al servidor (ver wrangler.jsonc). Las claves llegan por process.env.
declare module 'cloudflare:workers' {
  import type { Fetcher, R2Bucket } from '@cloudflare/workers-types';
  export const env: { ASSETS: Fetcher; MEDIOS: R2Bucket; ARCHIVOS: R2Bucket };
}
