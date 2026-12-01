import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  hasErrors,
  readRaw,
  readText,
  toFormFailure,
  useAuthForm,
} from '../src/useAuthForm';
import type { FormFailure } from '../src/useAuthForm';

const submit = jest.fn<Promise<FormFailure | null>, [FormData]>();

function TestForm() {
  const { errors, formError, submitting, onSubmit } = useAuthForm(submit);
  return (
    <form aria-label="Test form" onSubmit={onSubmit}>
      <input name="first" aria-label="First" />
      <input name="second" aria-label="Second" />
      <p>{errors.second}</p>
      {formError && <p role="alert">{formError}</p>}
      <button type="submit" disabled={submitting}>
        Send
      </button>
    </form>
  );
}

describe('form helpers', () => {
  it('trims text, but not raw values', () => {
    const form = new FormData();
    form.set('field', '  value  ');
    expect(readText(form, 'field')).toBe('value');
    expect(readRaw(form, 'field')).toBe('  value  ');
    expect(readRaw(form, 'missing')).toBe('');
  });

  it('checks whether there are errors', () => {
    expect(hasErrors({})).toBe(false);
    expect(hasErrors({ name: 'Enter your name.' })).toBe(true);
  });

  it('separates field errors from form errors', () => {
    expect(toFormFailure({ ok: false, field: 'email', message: 'Taken' })).toEqual({
      errors: { email: 'Taken' },
    });
    expect(toFormFailure({ ok: false, message: 'Failed' })).toEqual({ message: 'Failed' });
  });
});

describe('useAuthForm', () => {
  it('shows errors, focuses the first invalid field and keeps values', async () => {
    const user = userEvent.setup();
    // "second" is listed first here, but comes second in the form.
    submit.mockResolvedValue({ errors: { second: 'Second is wrong', first: 'First is wrong' } });
    render(<TestForm />);
    await user.type(screen.getByLabelText('First'), 'kept');
    await user.click(screen.getByRole('button', { name: 'Send' }));

    expect(await screen.findByText('Second is wrong')).toBeInTheDocument();
    expect(screen.getByLabelText('First')).toHaveFocus();
    expect(screen.getByLabelText('First')).toHaveValue('kept');
    expect(submit.mock.calls[0]?.[0].get('first')).toBe('kept');
  });

  it('shows a form error, then clears it after a successful try', async () => {
    const user = userEvent.setup();
    submit.mockResolvedValueOnce({ message: 'Not accepted' }).mockResolvedValueOnce(null);
    render(<TestForm />);
    await user.click(screen.getByRole('button', { name: 'Send' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Not accepted');
    await user.click(screen.getByRole('button', { name: 'Send' }));
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('shows a general message for unexpected errors', async () => {
    const error = new Error('Internal detail');
    const log = jest.spyOn(console, 'error').mockImplementation(() => undefined);
    submit.mockRejectedValue(error);
    render(<TestForm />);
    await userEvent.click(screen.getByRole('button', { name: 'Send' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Something went wrong. Please try again.',
    );
    expect(log).toHaveBeenCalledWith(error);
  });

  it('blocks a second submission until the first one finishes', async () => {
    let finish: (result: null) => void = () => undefined;
    submit.mockImplementation(
      () =>
        new Promise<null>((resolve) => {
          finish = resolve;
        }),
    );
    render(<TestForm />);
    const form = screen.getByRole('form', { name: 'Test form' });
    fireEvent.submit(form);
    fireEvent.submit(form);
    expect(submit).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('button', { name: 'Send' })).toBeDisabled();

    await act(async () => finish(null));
    expect(screen.getByRole('button', { name: 'Send' })).toBeEnabled();
  });
});
