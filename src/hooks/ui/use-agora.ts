import { useSyncExternalStore } from 'react';
import { agoraDoServidor } from '@/utils/server-clock';

let agora = agoraDoServidor();
const ouvintes = new Set<() => void>();
let timer: ReturnType<typeof setInterval> | undefined;

function assinar(ouvinte: () => void) {
  ouvintes.add(ouvinte);
  // Um timer de 1 s para a página inteira, ligado só enquanto alguém lê.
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

export const useAgora = () => useSyncExternalStore(assinar, () => agora, () => agora);
