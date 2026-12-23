import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { verificarSaude } from '@/services/api/status/api-status.requests';
import { PortaDaApi } from './porta-da-api';

vi.mock('@/services/api/status/api-status.requests', () => ({
  verificarSaude: vi.fn(),
  buscarAviso: vi.fn().mockResolvedValue({ mensagem: 'Volto amanhã.' }),
}));

const renderizar = () =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <PortaDaApi>
        <p>app no ar</p>
      </PortaDaApi>
    </QueryClientProvider>,
  );

describe('PortaDaApi', () => {
  it('abre o app quando a Api responde', async () => {
    vi.mocked(verificarSaude).mockResolvedValue(true);
    renderizar();
    expect(await screen.findByText('app no ar')).toBeInTheDocument();
  });

  it('mostra a página offline com o aviso quando a Api não responde', async () => {
    vi.mocked(verificarSaude).mockRejectedValue(new Error('fora'));
    renderizar();
    expect(await screen.findByRole('heading', { name: 'Kane está descansando' })).toBeInTheDocument();
    expect(await screen.findByText('Volto amanhã.')).toBeInTheDocument();
    expect(screen.queryByText('app no ar')).not.toBeInTheDocument();
  });

  it('mantém a página offline enquanto uma nova tentativa está em andamento', async () => {
    // A página offline, ao montar, já confere de novo (query velha); essa 2ª conferência nunca termina.
    vi.mocked(verificarSaude).mockRejectedValueOnce(new Error('fora')).mockReturnValue(new Promise(() => {}));
    renderizar();
    expect(await screen.findByRole('button', { name: 'Verificando…' })).toBeDisabled();
    expect(screen.getByRole('heading', { name: 'Kane está descansando' })).toBeInTheDocument();
    expect(screen.queryByText('Conectando ao servidor…')).not.toBeInTheDocument();
  });
});
