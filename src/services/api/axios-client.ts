import axios, { AxiosError } from 'axios';
import { API_URL } from '@/lib/api-url';
import { useAuthStore } from '@/store/auth-store';
import { ajustarRelogio } from '@/utils/server-clock';

// Sem VITE_API_URL é a mesma origem: em dev o proxy do Vite leva /api para a Api; em produção, o proxy reverso.
export const http = axios.create({ baseURL: `${API_URL}/api` });

http.interceptors.request.use((config) => {
  const token = useAuthStore.getState().session?.token;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

http.interceptors.response.use((response) => {
  if (response.headers.date) ajustarRelogio(String(response.headers.date));
  return response;
}, (error: AxiosError) => {
  // Token vencido ou sessão expurgada: descarta, e a próxima navegação abre outra.
  if (error.response?.status === 401) useAuthStore.getState().clear();
  return Promise.reject(error);
});

// ProblemDetails: `title` é a mensagem para a pessoa; no 5xx a Api já devolve texto genérico.
export function errorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const title = (error.response?.data as { title?: string } | undefined)?.title;
    if (title) return title;
    if (!error.response) return 'Sem conexão com o servidor.';
  }
  return 'Algo deu errado. Tente de novo.';
}
