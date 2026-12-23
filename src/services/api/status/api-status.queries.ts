import { useQuery } from '@tanstack/react-query';
import { buscarAviso, verificarSaude } from './api-status.requests';

export const statusKeys = {
  saude: ['verificar-saude'] as const,
  aviso: ['buscar-aviso'] as const,
};

const CONFERE_SAUDE_MS = 15000;

export const useSaudeQuery = () =>
  useQuery({ queryKey: statusKeys.saude, queryFn: verificarSaude, retry: false, refetchInterval: CONFERE_SAUDE_MS });

export const useAvisoQuery = () => useQuery({ queryKey: statusKeys.aviso, queryFn: buscarAviso, retry: false });
