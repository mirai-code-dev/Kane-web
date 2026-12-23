import { API_URL } from '@/lib/api-url';
import { http } from '@/services/api/axios-client';
import { interpretarAviso } from '@/utils/aviso';
import type { AvisoDeStatus } from './api-status.types';

const TIMEOUT_MS = 5000;

// `/health` fica na raiz da Api, fora de `/api`. Sem proxy configurado, o servidor responde index.html com 200,
// o que faria a Api parecer de pé; por isso a resposta HTML conta como falha.
// `/status.json` é do front (estático) e fica sempre na origem da própria página, mesmo com a Api em outro domínio.
export async function verificarSaude(): Promise<true> {
  const resposta = await http.get('/health', { baseURL: API_URL || '/', timeout: TIMEOUT_MS, responseType: 'text' });
  if (String(resposta.headers['content-type']).includes('text/html')) throw new Error('Api fora do ar.');
  return true;
}

export async function buscarAviso(): Promise<AvisoDeStatus> {
  const resposta = await http.get<unknown>('/status.json', { baseURL: '/', timeout: TIMEOUT_MS, params: { t: Date.now() } });
  return interpretarAviso(resposta.data);
}
