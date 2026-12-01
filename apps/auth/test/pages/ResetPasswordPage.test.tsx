import { resetPassword } from '@flora/api';
import { fireEvent, screen, waitFor } from '@testing-library/react';
import { currentState, currentUrl, renderAt } from '../../../../jest/utils';
import { ResetPasswordPage } from '../../src/pages/ResetPasswordPage';

jest.mock('@flora/api', () => ({
  ...jest.requireActual<object>('@flora/api'),
  resetPassword: jest.fn(),
}));
const resetMock = jest.mocked(resetPassword);

const url = '/auth/reset-password?next=/checkout';
const state = { identifier: 'test.user' };

function fillForm(confirmation = ' new password ') {
  const values = {
    'Reset code': ' ABCD2345 ',
    'New password': ' new password ',
    'Confirm new password': confirmation,
  };
  for (const [label, value] of Object.entries(values)) {
    fireEvent.change(screen.getByLabelText(label), { target: { value } });
  }
}

describe('ResetPasswordPage', () => {
  it('fills in the username or email, but not the code', () => {
    renderAt(<ResetPasswordPage />, url, { state });
    expect(screen.getByLabelText('Username or email')).toHaveValue('test.user');
    expect(screen.getByLabelText('Reset code')).toHaveValue('');
    expect(screen.getByLabelText('Reset code')).toHaveAttribute('autocomplete', 'one-time-code');
    expect(screen.getByRole('link', { name: 'Request a code' })).toHaveAttribute(
      'href',
      '/auth/forgot-password?next=%2Fcheckout',
    );
  });

  it('requires every field', async () => {
    const { user } = renderAt(<ResetPasswordPage />, url);
    await user.click(screen.getByRole('button', { name: 'Reset password' }));
    expect(await screen.findByText('Enter your username or email.')).toBeInTheDocument();
    expect(screen.getByText('Enter your reset code.')).toBeInTheDocument();
    expect(screen.getByText('Enter a password.')).toBeInTheDocument();
    expect(resetMock).not.toHaveBeenCalled();
  });

  it('checks that the passwords match', async () => {
    const { user } = renderAt(<ResetPasswordPage />, url, { state });
    fillForm('different');
    await user.click(screen.getByRole('button', { name: 'Reset password' }));
    expect(await screen.findByText("The passwords don't match.")).toBeInTheDocument();
    expect(resetMock).not.toHaveBeenCalled();
  });

  it('resets the password, then opens login with a success message', async () => {
    resetMock.mockResolvedValue({ ok: true });
    const { user } = renderAt(<ResetPasswordPage />, url, {
      state,
      route: '/auth/reset-password',
    });
    fillForm();
    await user.click(screen.getByRole('button', { name: 'Reset password' }));
    await waitFor(() => expect(currentUrl()).toBe('/auth/login?next=%2Fcheckout'));
    expect(currentState()).toEqual({ passwordReset: true });
    expect(resetMock).toHaveBeenCalledWith({
      identifier: 'test.user',
      code: 'ABCD2345',
      password: ' new password ',
    });
  });

  it('stays on the page if the reset fails', async () => {
    resetMock.mockResolvedValue({ ok: false, message: 'That code does not work.' });
    const { user } = renderAt(<ResetPasswordPage />, url, { state });
    fillForm();
    await user.click(screen.getByRole('button', { name: 'Reset password' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('That code does not work.');
    expect(currentUrl()).toBe(url);
  });
});
