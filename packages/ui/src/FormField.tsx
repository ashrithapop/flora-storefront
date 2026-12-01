import { useState } from 'react';
import type { ComponentProps } from 'react';
import { Icon } from './Icon.js';

const inputClass =
  'ui:mt-1 ui:w-full ui:rounded-xl ui:border ui:border-muted/50 ui:bg-white ui:px-4 ui:py-2.5 ui:aria-invalid:border-blush-600';

/** Props that connect a field to its hint and error. Also use them for a textarea. */
export function fieldProps(name: string, error?: string, hint?: string) {
  const describedBy = [hint && `${name}-hint`, error && `${name}-error`].filter(Boolean).join(' ');
  return {
    id: name,
    name,
    className: inputClass,
    'aria-invalid': error ? true : undefined,
    'aria-describedby': describedBy || undefined,
  };
}

export function FieldError({ name, error }: { name: string; error?: string }) {
  if (!error) return null;
  return (
    <p id={`${name}-error`} className="ui:mt-1 ui:text-sm ui:text-blush-700">
      {error}
    </p>
  );
}

function FieldHint({ name, hint }: { name: string; hint?: string }) {
  if (!hint) return null;
  return (
    <p id={`${name}-hint`} className="ui:mt-1 ui:text-sm ui:text-muted">
      {hint}
    </p>
  );
}

export interface TextFieldProps extends Omit<ComponentProps<'input'>, 'name' | 'className'> {
  /** Also used as the input's ID, so it must be unique on the page. */
  name: string;
  label: string;
  error?: string;
  hint?: string;
}

export function TextField({ name, label, error, hint, ...inputProps }: TextFieldProps) {
  return (
    <div>
      <label htmlFor={name} className="ui:font-semibold">
        {label}
      </label>
      <input {...inputProps} {...fieldProps(name, error, hint)} />
      <FieldHint name={name} hint={hint} />
      <FieldError name={name} error={error} />
    </div>
  );
}

export interface PasswordFieldProps extends Omit<TextFieldProps, 'type'> {
  /** Required, so password managers know whether to fill or create a password. */
  autoComplete: 'current-password' | 'new-password';
}

export function PasswordField({ name, label, error, hint, ...inputProps }: PasswordFieldProps) {
  const [visible, setVisible] = useState(false);

  return (
    <div>
      <label htmlFor={name} className="ui:font-semibold">
        {label}
      </label>
      <div className="ui:relative ui:mt-1">
        <input
          {...inputProps}
          {...fieldProps(name, error, hint)}
          type={visible ? 'text' : 'password'}
          autoCapitalize="none"
          spellCheck={false}
          style={{ marginTop: 0, paddingRight: '3.25rem' }}
        />
        <button
          type="button"
          aria-label={`Show ${label.toLowerCase()}`}
          aria-pressed={visible}
          aria-controls={name}
          onClick={() => setVisible((value) => !value)}
          className="ui:absolute ui:top-0 ui:right-0 ui:grid ui:size-11 ui:place-items-center ui:rounded-xl ui:text-leaf-700"
        >
          <Icon name={visible ? 'eyeOff' : 'eye'} />
        </button>
      </div>
      <FieldHint name={name} hint={hint} />
      <FieldError name={name} error={error} />
    </div>
  );
}

/** An error about the whole form. Screen readers announce it when it appears. */
export function FormError({ message }: { message: string }) {
  if (!message) return null;
  return (
    <p role="alert" className="ui:font-semibold ui:text-blush-700">
      {message}
    </p>
  );
}
