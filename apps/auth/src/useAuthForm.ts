import type { AuthFailure } from '@flora/api';
import { useRef, useState } from 'react';
import type { FormEvent } from 'react';

export type FieldErrors = Record<string, string>;

export interface FormFailure {
  errors?: FieldErrors;
  /** An error about the whole form. */
  message?: string;
}

/** Reads a field without changing it. Use this for passwords. */
export function readRaw(form: FormData, name: string): string {
  const value = form.get(name);
  return typeof value === 'string' ? value : '';
}

export function readText(form: FormData, name: string): string {
  return readRaw(form, name).trim();
}

export function hasErrors(errors: FieldErrors): boolean {
  return Object.keys(errors).length > 0;
}

export function toFormFailure({ field, message }: AuthFailure): FormFailure {
  return field ? { errors: { [field]: message } } : { message };
}

/**
 * Handles errors, focus and double submission. `submit` returns what went
 * wrong, or null if it worked. Fields keep their values after an error.
 */
export function useAuthForm(submit: (form: FormData) => Promise<FormFailure | null>) {
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  // State updates are too late to stop a fast second click, so use a ref as well.
  const locked = useRef(false);

  async function handleSubmit(form: HTMLFormElement) {
    if (locked.current) return;
    locked.current = true;
    setSubmitting(true);
    setFormError('');

    let failure: FormFailure | null;
    try {
      failure = await submit(new FormData(form));
    } catch (error) {
      console.error(error);
      failure = { message: 'Something went wrong. Please try again.' };
    }

    const fieldErrors = failure?.errors ?? {};
    locked.current = false;
    setSubmitting(false);
    setErrors(fieldErrors);
    setFormError(failure?.message ?? '');

    const firstInvalid = Array.from(form.elements).find(
      (element) => element instanceof HTMLInputElement && Object.hasOwn(fieldErrors, element.name),
    );
    if (firstInvalid instanceof HTMLInputElement) firstInvalid.focus();
  }

  return {
    errors,
    formError,
    submitting,
    onSubmit: (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      void handleSubmit(event.currentTarget);
    },
  };
}
