import type { ButtonHTMLAttributes } from 'react';

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  /** `primario` é a ação da tela (uma por vez); `secundario` é o resto. */
  variante?: 'primario' | 'secundario';
  /** Botão de uma linha, para atalhos e filtros. */
  compacto?: boolean;
};

const base = 'rounded-md font-medium motion-safe:transition-[background-color,border-color,opacity] disabled:cursor-not-allowed disabled:opacity-50';
const variantes = {
  primario: 'bg-primary-fill text-on-primary hover:bg-violet-700 active:bg-violet-800',
  secundario: 'border border-border hover:border-primary hover:bg-surface-raised aria-pressed:border-primary aria-pressed:bg-surface-raised',
};

export function Button({ variante = 'secundario', compacto = false, className, type = 'button', ...props }: ButtonProps) {
  const tamanho = compacto ? 'px-3 py-1 text-sm' : 'px-5 py-2.5';
  return <button type={type} className={`${base} ${variantes[variante]} ${tamanho} ${className ?? ''}`} {...props} />;
}
