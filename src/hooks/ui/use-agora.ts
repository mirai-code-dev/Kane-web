import { useSyncExternalStore } from 'react';
import { agoraDoServidor } from '@/utils/server-clock';

let agora = agoraDoServidor();
const ouvintes = new Set<() => void>();
let timer: ReturnType<typeof setInterval> | undefined;

function assinar(ouvinte: () => void) {
  ouvintes.add(ouvinte);
  // Um único relógio de 1 s para a página inteira, ligado só enquanto alguém o lê. Timer é assinatura
  // de algo externo, o caso em que o padrão aceita efeito (aqui via useSyncExternalStore, sem useEffect).
  timer ??= setInterval(() => {
    agora = agoraDoServidor();
    ouvintes.forEach((o) => o());
  }, 1000);
  return () => {
    ouvintes.delete(ouvinte);
    if (ouvintes.size === 0) {
      clearInterval(timer);
      timer = undefined;
    }
  };
}

/** Instante atual do SERVIDOR em ms, atualizado a cada segundo. Compartilhado: 50 cartões = 1 timer. */
export const useAgora = () => useSyncExternalStore(assinar, () => agora, () => agora);
