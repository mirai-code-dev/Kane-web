import { http } from '@/services/api/axios-client';
import type { Session } from './api-sessions.types';

export const iniciarSessao = async () => (await http.post<Session>('/sessions')).data;
