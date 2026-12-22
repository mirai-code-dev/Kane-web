import { errorMessage } from '@/services/api/axios-client';

export type ErrorAlertProps = { error: unknown; className?: string };

export function ErrorAlert({ error, className }: ErrorAlertProps) {
  return (
    <p role="alert" className={`rounded-md border border-error px-3 py-2 text-sm text-error ${className ?? ''}`}>
      {errorMessage(error)}
    </p>
  );
}
