import axios, { AxiosError } from 'axios';
import { useAuthStore } from '@/store/auth-store';
import { ajustarRelogio } from '@/utils/server-clock';

/** Mesma origem: em dev o proxy do Vite leva /api para a Api; em produção, o proxy reverso. */
export const http = axios.create({ baseURL: '/api' });

http.interceptors.request.use((config) => {
  const token = useAuthStore.getState().session?.token;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

http.interceptors.response.use((response) => {
  if (response.headers.date) ajustarRelogio(String(response.headers.date));
  return response;
}, (error: AxiosError) => {
  // Token vencido ou sessão expurgada: descarta, e o próximo render abre uma sessão nova.
  if (error.response?.status === 401) useAuthStore.getState().clear();
  return Promise.reject(error);
});

/** A Api responde ProblemDetails (RFC 9457): `title` é a mensagem para a pessoa; 5xx já vem genérico. */
export function errorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const title = (error.response?.data as { title?: string } | undefined)?.title;
    if (title) return title;
    if (!error.response) return 'Sem conexão com o servidor.';
  }
  return 'Algo deu errado. Tente de novo.';
}
