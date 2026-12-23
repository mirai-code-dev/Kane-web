/** Origem da Api quando o front mora em outro lugar (Cloudflare Pages). Vazio = mesma origem, atrás do proxy (nginx ou Vite). */
export const API_URL = String(import.meta.env.VITE_API_URL ?? '').replace(/\/+$/, '');
