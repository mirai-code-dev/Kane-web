import { HubConnection, HubConnectionBuilder, HubConnectionState, LogLevel } from '@microsoft/signalr';
import { API_URL } from '@/lib/api-url';
import { queryClient } from '@/lib/query-client';
import { useAuthStore } from '@/store/auth-store';
import {
  aplicarEncerrado, aplicarLance, aplicarObservando, aplicarPergunta, aplicarResposta, aplicarSuperado,
} from './aplicar-evento';

// Uma conexão para o app todo: `Outbid` vai ao usuário, não ao grupo, e o saldo precisa estar certo fora da tela do leilão.
let conexao: HubConnection | undefined;
const salas = new Set<string>();

function criar() {
  const c = new HubConnectionBuilder()
    // Sem cookie: o token vai em header/query, então o CORS da Api não precisa de credenciais.
    .withUrl(`${API_URL}/hubs/auctions`, { accessTokenFactory: () => useAuthStore.getState().session?.token ?? '', withCredentials: false })
    .withAutomaticReconnect()
    .configureLogging(LogLevel.Warning)
    .build();
  c.on('BidPlaced', aplicarLance);
  c.on('Outbid', aplicarSuperado);
  c.on('AuctionClosed', aplicarEncerrado);
  c.on('Watchers', aplicarObservando);
  c.on('QuestionAsked', aplicarPergunta);
  c.on('QuestionAnswered', aplicarResposta);
  // Depois de uma queda, eventos se perderam: reentra nas salas e busca o estado de novo.
  c.onreconnected(async () => {
    await Promise.all([...salas].map(async (id) => aplicarObservando(id, await c.invoke<number>('JoinAuction', id))));
    void queryClient.invalidateQueries();
  });
  return c;
}

async function garantir() {
  conexao ??= criar();
  if (conexao.state === HubConnectionState.Disconnected) await conexao.start();
  return conexao;
}

export async function entrarNaSala(auctionId: string) {
  salas.add(auctionId);
  aplicarObservando(auctionId, await (await garantir()).invoke<number>('JoinAuction', auctionId));
}

export async function sairDaSala(auctionId: string) {
  salas.delete(auctionId);
  if (conexao?.state === HubConnectionState.Connected) await conexao.invoke('LeaveAuction', auctionId);
}

export const conectarAoVivo = () => garantir().catch(() => undefined);
