import { queryClient } from '@/lib/query-client';
import { auctionKeys } from '@/services/api/auctions/api-auctions.queries';
import type { AuctionDetail, BidItem, QuestionItem } from '@/services/api/auctions/api-auctions.types';
import { useAuthStore } from '@/store/auth-store';
import { useLiveStore } from '@/store/live-store';
import { aplicarEncerrado, aplicarLance, aplicarPergunta, aplicarResposta, aplicarSuperado, type BidPlacedEvent } from './aplicar-evento';

const ID = 'leilao-1';
const fim = '2026-12-22T20:00:00.000Z';

const detalhe = (extra: Partial<AuctionDetail> = {}): AuctionDetail => ({
  id: ID, title: 'Rádio', description: null, category: 'Electronics', condition: 'Good', startingPrice: 100, minIncrement: 10, currentBidAmount: null, nextMinimumBid: 100,
  endsAt: fim, antiSnipingWindowSeconds: 30, antiSnipingExtensionSeconds: 30, extensionsLeft: 2, status: 'Open',
  creatorParticipantId: 'c', leaderParticipantId: null, creatorDisplayName: 'Criador', leaderDisplayName: null, bidCount: 0, closedAt: null, ...extra,
});

const lance = (extra: Partial<BidPlacedEvent> = {}): BidPlacedEvent => ({
  auctionId: ID, bidId: 'b1', amount: 100, leaderParticipantId: 'p1', leaderDisplayName: 'Ana', placedAt: '2026-12-22T19:00:00.000Z', endsAt: fim, isAuto: false, ...extra,
});

beforeEach(() => {
  queryClient.clear();
  useLiveStore.setState({ prorrogacao: {}, superado: {} });
  queryClient.setQueryData(auctionKeys.detalhe(ID), detalhe());
  queryClient.setQueryData<BidItem[]>(auctionKeys.lances(ID), []);
});

describe('aplicarLance', () => {
  it('atualiza preço, líder, contagem e próximo mínimo, e põe o lance no topo', () => {
    aplicarLance(lance());

    const a = queryClient.getQueryData<AuctionDetail>(auctionKeys.detalhe(ID))!;
    expect(a).toMatchObject({ currentBidAmount: 100, nextMinimumBid: 110, leaderDisplayName: 'Ana', bidCount: 1 });
    expect(queryClient.getQueryData<BidItem[]>(auctionKeys.lances(ID))![0]).toMatchObject({ id: 'b1', amount: 100 });
  });

  it('é idempotente: o mesmo lance pelo POST e pelo SignalR conta uma vez', () => {
    aplicarLance(lance());
    aplicarLance(lance());

    expect(queryClient.getQueryData<AuctionDetail>(auctionKeys.detalhe(ID))!.bidCount).toBe(1);
    expect(queryClient.getQueryData<BidItem[]>(auctionKeys.lances(ID))).toHaveLength(1);
  });

  it('fim empurrado vira aviso de prorrogação e gasta uma das restantes', () => {
    aplicarLance(lance({ endsAt: '2026-12-22T20:00:30.000Z' }));

    expect(queryClient.getQueryData<AuctionDetail>(auctionKeys.detalhe(ID))!.extensionsLeft).toBe(1);
    expect(useLiveStore.getState().prorrogacao[ID]?.segundos).toBe(30);
  });

  it('fim igual não avisa nada', () => {
    aplicarLance(lance());
    expect(useLiveStore.getState().prorrogacao[ID]).toBeUndefined();
  });

  it('o preço nunca desce: o lance coberto que chega depois do automático só entra no histórico', () => {
    aplicarLance(lance({ bidId: 'auto', amount: 120, leaderParticipantId: 'p2', leaderDisplayName: 'Bia', isAuto: true }));
    aplicarLance(lance({ bidId: 'b1', amount: 110 }));

    expect(queryClient.getQueryData<AuctionDetail>(auctionKeys.detalhe(ID))).toMatchObject({ currentBidAmount: 120, leaderDisplayName: 'Bia', bidCount: 2 });
  });
});

describe('aplicarSuperado', () => {
  it('devolve a reserva ao saldo e registra o aviso', () => {
    useAuthStore.setState({ session: { participantId: 'p1', displayName: 'Ana', credits: 900, expiresAt: fim, token: 't' } });

    aplicarSuperado({ participantId: 'p1', auctionId: ID, yourAmount: 100, newAmount: 110, releasedAmount: 100 });

    expect(useAuthStore.getState().session!.credits).toBe(1000);
    expect(useLiveStore.getState().superado[ID]).toMatchObject({ seuLance: 100, novoLance: 110 });
  });
});

describe('aplicarEncerrado', () => {
  it('marca o leilão como encerrado', () => {
    aplicarEncerrado({ auctionId: ID, winnerParticipantId: 'p1', winningAmount: 100, closedAt: fim, releasedAmount: 0 });
    expect(queryClient.getQueryData<AuctionDetail>(auctionKeys.detalhe(ID))!.status).toBe('Closed');
  });

  it('devolve ao vencedor a sobra do teto, e a mais ninguém', () => {
    useAuthStore.setState({ session: { participantId: 'p1', displayName: 'Ana', credits: 800, expiresAt: fim, token: 't' } });

    aplicarEncerrado({ auctionId: ID, winnerParticipantId: 'p2', winningAmount: 120, closedAt: fim, releasedAmount: 80 });
    expect(useAuthStore.getState().session!.credits).toBe(800);

    aplicarEncerrado({ auctionId: ID, winnerParticipantId: 'p1', winningAmount: 120, closedAt: fim, releasedAmount: 80 });
    expect(useAuthStore.getState().session!.credits).toBe(880);
  });
});

describe('perguntas ao vivo', () => {
  const pergunta = { auctionId: ID, questionId: 'q1', askerParticipantId: 'p1', askerDisplayName: 'Ana', text: 'Funciona?', createdAt: fim };

  beforeEach(() => queryClient.setQueryData<QuestionItem[]>(auctionKeys.perguntas(ID), []));

  it('põe a pergunta no topo, uma vez só', () => {
    aplicarPergunta(pergunta);
    aplicarPergunta(pergunta);

    expect(queryClient.getQueryData<QuestionItem[]>(auctionKeys.perguntas(ID))).toHaveLength(1);
  });

  it('a resposta chega na pergunta certa', () => {
    aplicarPergunta(pergunta);
    aplicarPergunta({ ...pergunta, questionId: 'q2' });

    aplicarResposta({ auctionId: ID, questionId: 'q1', answer: 'Sim.', answeredAt: fim });

    const lista = queryClient.getQueryData<QuestionItem[]>(auctionKeys.perguntas(ID))!;
    expect(lista.find((q) => q.id === 'q1')?.answer).toBe('Sim.');
    expect(lista.find((q) => q.id === 'q2')?.answer).toBeNull();
  });
});
