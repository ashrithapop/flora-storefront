import { signUp } from '@flora/api';
import { useSessionStore } from '@flora/store';
import { fireEvent, screen, waitFor } from '@testing-library/react';
import { renderAt, testUser } from '../../../../jest/utils';
import { SignUpPage } from '../../src/pages/SignUpPage';

jest.mock('@flora/api', () => ({
  ...jest.requireActual<object>('@flora/api'),
  signUp: jest.fn(),
}));
const signUpMock = jest.mocked(signUp);

const validValues = {
  Name: ' Test User ',
  Username: 'test.user',
  Email: 'test@example.com',
  Password: ' my password ',
  'Confirm password': ' my password ',
};

function fillForm(changes: Partial<typeof validValues> = {}) {
  for (const [label, value] of Object.entries({ ...validValues, ...changes })) {
    fireEvent.change(screen.getByLabelText(label), { target: { value } });
  }
}

describe('SignUpPage', () => {
  it('warns that this is a demo, and its login link keeps next', () => {
    renderAt(<SignUpPage />, '/auth/signup?next=/checkout');
    expect(screen.getByText(/This is a demo/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Log in' })).toHaveAttribute(
      'href',
      '/auth/login?next=%2Fcheckout',
    );
    expect(screen.getByLabelText('Password')).toHaveAttribute('autocomplete', 'new-password');
  });

  it('shows all missing fields and focuses the first one', async () => {
    const { user } = renderAt(<SignUpPage />, '/auth/signup');
    await user.click(screen.getByRole('button', { name: 'Sign up' }));
    expect(await screen.findByText('Enter your name.')).toBeInTheDocument();
    expect(screen.getByText('Choose a username.')).toBeInTheDocument();
    expect(screen.getByText('Enter your email address.')).toBeInTheDocument();
    expect(screen.getByText('Enter a password.')).toBeInTheDocument();
    expect(screen.getByLabelText('Name')).toHaveFocus();
    expect(signUpMock).not.toHaveBeenCalled();
  });

  it('checks the username and that the passwords match', async () => {
    const { user } = renderAt(<SignUpPage />, '/auth/signup');
    fillForm({ Username: 'a b', 'Confirm password': 'different' });
    await user.click(screen.getByRole('button', { name: 'Sign up' }));
    expect(await screen.findByText("The passwords don't match.")).toBeInTheDocument();
    expect(screen.getByLabelText('Username')).toBeInvalid();
    expect(signUpMock).not.toHaveBeenCalled();
  });

  it('creates the account and logs in', async () => {
    signUpMock.mockResolvedValue({ ok: true, user: testUser });
    const { user } = renderAt(<SignUpPage />, '/auth/signup');
    fillForm();
    await user.click(screen.getByRole('button', { name: 'Sign up' }));
    await waitFor(() => expect(useSessionStore.getState().user).toEqual(testUser));
    expect(signUpMock).toHaveBeenCalledWith({
      name: 'Test User',
      username: 'test.user',
      email: 'test@example.com',
      password: ' my password ',
    });
  });

  it('links an API error to its field', async () => {
    signUpMock.mockResolvedValue({ ok: false, field: 'username', message: 'Username taken.' });
    const { user } = renderAt(<SignUpPage />, '/auth/signup');
    fillForm();
    await user.click(screen.getByRole('button', { name: 'Sign up' }));
    expect(await screen.findByText('Username taken.')).toBeInTheDocument();
    expect(screen.getByLabelText('Username')).toHaveFocus();
    expect(useSessionStore.getState().user).toBeNull();
  });
});
