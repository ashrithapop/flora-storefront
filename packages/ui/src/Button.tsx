import type { ComponentProps } from 'react';

export type ButtonVariant = 'primary' | 'secondary' | 'quiet';

const base =
  'ui:inline-flex ui:min-h-11 ui:items-center ui:justify-center ui:gap-2 ui:rounded-full ui:px-5 ui:py-2 ui:text-sm ui:font-semibold ui:transition-colors ui:disabled:cursor-not-allowed ui:disabled:opacity-60';

const variants: Record<ButtonVariant, string> = {
  primary: 'ui:bg-leaf-700 ui:text-white ui:hover:bg-leaf-900',
  secondary:
    'ui:border ui:border-leaf-700 ui:bg-transparent ui:text-leaf-700 ui:hover:bg-leaf-100',
  quiet: 'ui:bg-transparent ui:text-blush-600 ui:hover:bg-blush-100',
};

/** Use this to style a link as a button. */
export function buttonClass(variant: ButtonVariant = 'primary'): string {
  return `${base} ${variants[variant]}`;
}

export interface ButtonProps extends Omit<ComponentProps<'button'>, 'className'> {
  variant?: ButtonVariant;
}

export function Button({ variant = 'primary', type = 'button', ...props }: ButtonProps) {
  return <button type={type} className={buttonClass(variant)} {...props} />;
}
