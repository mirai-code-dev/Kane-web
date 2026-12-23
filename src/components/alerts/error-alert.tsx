import { Alert } from '@mirai-code-dev/ui';
import { errorMessage } from '@/services/api/axios-client';

export type ErrorAlertProps = { error: unknown; className?: string };

/** O pacote recebe só o texto; tirar a mensagem do erro do axios é coisa do app. */
export function ErrorAlert({ error, className }: ErrorAlertProps) {
  return <Alert tom="erro" className={className}>{errorMessage(error)}</Alert>;
}
