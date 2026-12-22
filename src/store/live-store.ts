import { create } from 'zustand';

/** O que aconteceu AGORA e a tela precisa dizer (não é dado do servidor, é aviso). Some por idade, não por efeito. */
type LiveState = {
  prorrogacao: Record<string, { em: number; segundos: number }>;
  superado: Record<string, { em: number; seuLance: number; novoLance: number }>;
  prorrogou: (leilaoId: string, segundos: number) => void;
  foiSuperado: (leilaoId: string, seuLance: number, novoLance: number) => void;
  limparSuperado: (leilaoId: string) => void;
};

export const useLiveStore = create<LiveState>((set) => ({
  prorrogacao: {},
  superado: {},
  prorrogou: (id, segundos) => set((s) => ({ prorrogacao: { ...s.prorrogacao, [id]: { em: Date.now(), segundos } } })),
  foiSuperado: (id, seuLance, novoLance) => set((s) => ({ superado: { ...s.superado, [id]: { em: Date.now(), seuLance, novoLance } } })),
  limparSuperado: (id) => set((s) => ({ superado: Object.fromEntries(Object.entries(s.superado).filter(([k]) => k !== id)) })),
}));
