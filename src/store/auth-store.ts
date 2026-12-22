import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { Session } from '@/services/api/sessions/api-sessions.types';

type AuthState = { session: Session | null; set: (s: Session) => void; clear: () => void };

/** sessionStorage: a sessão é anônima e descartável, então fechar a aba é sair (a Api expurga o que vence). */
export const useAuthStore = create<AuthState>()(
  persist((set) => ({ session: null, set: (session) => set({ session }), clear: () => set({ session: null }) }), {
    name: 'kane-session',
    storage: createJSONStorage(() => sessionStorage),
  }),
);
