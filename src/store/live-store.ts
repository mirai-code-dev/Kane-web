import { create } from 'zustand';

// Avisos do que acabou de acontecer, não dado do servidor. Somem por idade, não por efeito.
type LiveState = {
  prorrogacao: Record<string, { em: number; segundos: number }>;
  superado: Record<string, { em: number; seuLance: number; novoLance: number }>;
  /** Quantos participantes estão com a tela do leilão aberta; só o servidor sabe, o store apenas guarda o último número. */
  quantosObservam: Record<string, number>;
  prorrogou: (leilaoId: string, segundos: number) => void;
  foiSuperado: (leilaoId: string, seuLance: number, novoLance: number) => void;
  limparSuperado: (leilaoId: string) => void;
  observando: (leilaoId: string, quantos: number) => void;
};

export const useLiveStore = create<LiveState>((set) => ({
  prorrogacao: {},
  superado: {},
  quantosObservam: {},
  prorrogou: (id, segundos) => set((s) => ({ prorrogacao: { ...s.prorrogacao, [id]: { em: Date.now(), segundos } } })),
  foiSuperado: (id, seuLance, novoLance) => set((s) => ({ superado: { ...s.superado, [id]: { em: Date.now(), seuLance, novoLance } } })),
  limparSuperado: (id) => set((s) => ({ superado: Object.fromEntries(Object.entries(s.superado).filter(([k]) => k !== id)) })),
  observando: (id, quantos) => set((s) => ({ quantosObservam: { ...s.quantosObservam, [id]: quantos } })),
}));
