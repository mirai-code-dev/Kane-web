import { HubConnection, HubConnectionBuilder, HubConnectionState, LogLevel } from '@microsoft/signalr';
import { queryClient } from '@/lib/query-client';
import { useAuthStore } from '@/store/auth-store';
import { aplicarEncerrado, aplicarLance, aplicarSuperado } from './aplicar-evento';

/** Uma conexão para o app todo: `Outbid` vai ao usuário (não ao grupo), então o saldo precisa continuar certo fora da tela do leilão. */
let conexao: HubConnection | undefined;
const salas = new Set<string>();

function criar() {
  const c = new HubConnectionBuilder()
    .withUrl('/hubs/auctions', { accessTokenFactory: () => useAuthStore.getState().session?.token ?? '' })
    .withAutomaticReconnect()
    .configureLogging(LogLevel.Warning)
    .build();
  c.on('BidPlaced', aplicarLance);
  c.on('Outbid', aplicarSuperado);
  c.on('AuctionClosed', aplicarEncerrado);
  // Depois de uma queda, eventos se perderam: reentra nas salas e busca o estado de novo.
  c.onreconnected(async () => {
    await Promise.all([...salas].map((id) => c.invoke('JoinAuction', id)));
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
  await (await garantir()).invoke('JoinAuction', auctionId);
}

export async function sairDaSala(auctionId: string) {
  salas.delete(auctionId);
  if (conexao?.state === HubConnectionState.Connected) await conexao.invoke('LeaveAuction', auctionId);
}

/** Abre a conexão só para receber `Outbid` (saldo), sem entrar em sala. */
export const conectarAoVivo = () => garantir().catch(() => undefined);
