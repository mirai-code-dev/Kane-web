import { createBrowserRouter } from 'react-router';
import { AppLayout } from '@/layout/app-layout';
import { iniciarSessao } from '@/services/api/sessions';
import { conectarAoVivo } from '@/services/realtime/hub';
import { useAuthStore } from '@/store/auth-store';

async function garantirSessao() {
  const { session, set } = useAuthStore.getState();
  const vencida = session && new Date(session.expiresAt).getTime() <= Date.now();
  if (!session || vencida) set(await iniciarSessao());
  void conectarAoVivo(); // o `Outbid` (saldo de volta) chega ao usuário em qualquer tela
  return null;
}

export const router = createBrowserRouter([
  {
    loader: garantirSessao,
    element: <AppLayout />,
    children: [
      { index: true, lazy: async () => ({ Component: (await import('@/pages/leiloes/page')).default }) },
      { path: 'como-funciona', lazy: async () => ({ Component: (await import('@/pages/como-funciona/page')).default }) },
      { path: 'leiloes/:id', lazy: async () => ({ Component: (await import('@/pages/leiloes/leilao/page')).default }) },
    ],
  },
]);
