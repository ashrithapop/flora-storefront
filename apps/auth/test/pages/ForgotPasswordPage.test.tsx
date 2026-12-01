import { requestPasswordReset } from '@flora/api';
import { screen } from '@testing-library/react';
import { currentState, currentUrl, renderAt } from '../../../../jest/utils';
import { ForgotPasswordPage } from '../../src/pages/ForgotPasswordPage';

jest.mock('@flora/api', () => ({
  ...jest.requireActual<object>('@flora/api'),
  requestPasswordReset: jest.fn(),
}));
const requestMock = jest.mocked(requestPasswordReset);

async function requestCode(url = '/auth/forgot-password') {
  requestMock.mockResolvedValue({ ok: true, demoCode: 'ABCD2345' });
  const { user } = renderAt(<ForgotPasswordPage />, url);
  await user.type(screen.getByLabelText('Username or email'), ' test.user ');
  await user.click(screen.getByRole('button', { name: 'Get reset code' }));
  await screen.findByText('ABCD2345');
  return user;
}

describe('ForgotPasswordPage', () => {
  it('requires a username or email', async () => {
    const { user } = renderAt(<ForgotPasswordPage />, '/auth/forgot-password');
    await user.click(screen.getByRole('button', { name: 'Get reset code' }));
    expect(await screen.findByText('Enter your username or email.')).toBeInTheDocument();
    expect(requestMock).not.toHaveBeenCalled();
  });

  it('shows the code and moves focus to it', async () => {
    await requestCode();
    expect(requestMock).toHaveBeenCalledWith('test.user');
    expect(screen.getByRole('heading', { name: 'Your demo code' })).toHaveFocus();
  });

  it('opens the reset page without putting the code in the URL or router state', async () => {
    const user = await requestCode('/auth/forgot-password?next=/checkout');
    await user.click(screen.getByRole('link', { name: 'Reset password' }));
    expect(currentUrl()).toBe('/auth/reset-password?next=%2Fcheckout');
    expect(currentState()).toEqual({ identifier: 'test.user' });
  });

  it('can go back to the form to request another code', async () => {
    const user = await requestCode();
    await user.click(screen.getByRole('button', { name: 'Request another code' }));
    expect(screen.getByLabelText('Username or email')).toBeInTheDocument();
    expect(screen.queryByText('ABCD2345')).not.toBeInTheDocument();
  });

  it('shows API errors', async () => {
    requestMock.mockResolvedValue({ ok: false, message: 'Storage is blocked.' });
    const { user } = renderAt(<ForgotPasswordPage />, '/auth/forgot-password');
    await user.type(screen.getByLabelText('Username or email'), 'test.user');
    await user.click(screen.getByRole('button', { name: 'Get reset code' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Storage is blocked.');
  });

  it('keeps next when going back to login', () => {
    renderAt(<ForgotPasswordPage />, '/auth/forgot-password?next=/checkout');
    expect(screen.getByRole('link', { name: 'Back to log in' })).toHaveAttribute(
      'href',
      '/auth/login?next=%2Fcheckout',
    );
  });
});
