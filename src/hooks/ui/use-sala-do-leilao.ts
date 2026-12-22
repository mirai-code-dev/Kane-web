import { useEffect } from 'react';
import { entrarNaSala, sairDaSala } from '@/services/realtime/hub';

// Efeito porque a conexão é um recurso externo (WebSocket) com entrada e saída; derivar no render não serve.
export function useSalaDoLeilao(auctionId: string) {
  useEffect(() => {
    void entrarNaSala(auctionId).catch(() => undefined); // sem tempo real a tela segue funcionando, só sem atualizar sozinha
    return () => void sairDaSala(auctionId).catch(() => undefined);
  }, [auctionId]);
}
