import { logIn } from '@flora/api';
import { useSessionStore } from '@flora/store';
import { screen, waitFor } from '@testing-library/react';
import { renderAt, testUser } from '../../../../jest/utils';
import { LoginPage } from '../../src/pages/LoginPage';

jest.mock('@flora/api', () => ({
  ...jest.requireActual<object>('@flora/api'),
  logIn: jest.fn(),
}));
const logInMock = jest.mocked(logIn);

describe('LoginPage', () => {
  it('has the right fields, and its links keep next', () => {
    renderAt(<LoginPage />, '/auth/login?next=/checkout');
    expect(screen.getByLabelText('Username')).toHaveAttribute('autocomplete', 'username');
    expect(screen.getByLabelText('Password')).toHaveAttribute('autocomplete', 'current-password');
    expect(screen.getByRole('link', { name: 'Forgot password?' })).toHaveAttribute(
      'href',
      '/auth/forgot-password?next=%2Fcheckout',
    );
    expect(screen.getByRole('link', { name: 'Sign up' })).toHaveAttribute(
      'href',
      '/auth/signup?next=%2Fcheckout',
    );
    expect(document.title).toContain('Log in');
  });

  it('requires both fields and links the errors to them', async () => {
    const { user } = renderAt(<LoginPage />, '/auth/login');
    await user.click(screen.getByRole('button', { name: 'Log in' }));
    expect(await screen.findByText('Enter your username.')).toBeInTheDocument();
    expect(screen.getByLabelText('Password')).toHaveAccessibleDescription('Enter your password.');
    expect(screen.getByLabelText('Username')).toHaveFocus();
    expect(logInMock).not.toHaveBeenCalled();
  });

  it('logs in without changing the password', async () => {
    logInMock.mockResolvedValue({ ok: true, user: testUser });
    const { user } = renderAt(<LoginPage />, '/auth/login');
    await user.type(screen.getByLabelText('Username'), ' test.user ');
    await user.type(screen.getByLabelText('Password'), ' my password ');
    await user.click(screen.getByRole('button', { name: 'Log in' }));
    await waitFor(() => expect(useSessionStore.getState().user).toEqual(testUser));
    expect(logInMock).toHaveBeenCalledWith('test.user', ' my password ');
  });

  it('shows a failed login and stays logged out', async () => {
    logInMock.mockResolvedValue({ ok: false, message: 'Login failed.' });
    const { user } = renderAt(<LoginPage />, '/auth/login');
    await user.type(screen.getByLabelText('Username'), 'test.user');
    await user.type(screen.getByLabelText('Password'), 'wrong password');
    await user.click(screen.getByRole('button', { name: 'Log in' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Login failed.');
    expect(screen.getByLabelText('Username')).toHaveValue('test.user');
    expect(useSessionStore.getState().user).toBeNull();
  });

  it('shows and hides the password', async () => {
    const { user } = renderAt(<LoginPage />, '/auth/login');
    const toggle = screen.getByRole('button', { name: 'Show password' });
    expect(screen.getByLabelText('Password')).toHaveAttribute('type', 'password');
    await user.click(toggle);
    expect(screen.getByLabelText('Password')).toHaveAttribute('type', 'text');
    expect(toggle).toHaveAttribute('aria-pressed', 'true');
  });

  it('shows a success message after a password reset', () => {
    renderAt(<LoginPage />, '/auth/login', { state: { passwordReset: true } });
    expect(screen.getByRole('status')).toHaveTextContent('Your password has been changed.');
  });
});
