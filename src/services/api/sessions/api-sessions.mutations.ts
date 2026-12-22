import { useMutation } from '@tanstack/react-query';
import { useAuthStore } from '@/store/auth-store';
import { iniciarSessao } from './api-sessions.requests';

export const useIniciarSessaoMutation = () =>
  useMutation({ mutationKey: ['iniciar-sessao'], mutationFn: iniciarSessao, onSuccess: (s) => useAuthStore.getState().set(s) });
