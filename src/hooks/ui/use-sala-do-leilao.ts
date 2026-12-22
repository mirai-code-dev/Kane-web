import { useEffect } from 'react';
import { entrarNaSala, sairDaSala } from '@/services/realtime/hub';

/**
 * Entra na sala do leilão enquanto a tela estiver aberta. É um efeito porque a conexão é um recurso
 * externo (WebSocket) com entrada e saída; derivar no render não serve. O cleanup sai da sala.
 */
export function useSalaDoLeilao(auctionId: string) {
  useEffect(() => {
    void entrarNaSala(auctionId).catch(() => undefined); // sem tempo real a tela segue funcionando, só sem atualizar sozinha
    return () => void sairDaSala(auctionId).catch(() => undefined);
  }, [auctionId]);
}
