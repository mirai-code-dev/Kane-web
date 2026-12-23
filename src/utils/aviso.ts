import type { AvisoDeStatus } from '@/services/api/status/api-status.types';

const texto = (v: unknown) => (typeof v === 'string' && v.trim() ? v.trim() : undefined);

/** O servidor devolve index.html quando o arquivo não existe, então nada do que chega é confiável. */
export function interpretarAviso(bruto: unknown): AvisoDeStatus {
  if (typeof bruto !== 'object' || bruto === null) return {};
  const { mensagem, retorno } = bruto as Record<string, unknown>;
  const data = texto(retorno);
  return { mensagem: texto(mensagem), retorno: data && !Number.isNaN(Date.parse(data)) ? data : undefined };
}
