import { endSession, startSession } from '@flora/store';
import { act, render, screen } from '@testing-library/react';
import { testUser } from '../../../../jest/utils';
import { SessionStatus } from '../../src/components/SessionStatus';

describe('SessionStatus', () => {
  it('announces login, account changes and logout', () => {
    render(<SessionStatus />);
    expect(screen.getByRole('status')).toBeEmptyDOMElement();
    act(() => startSession(testUser));
    expect(screen.getByRole('status')).toHaveTextContent('Logged in as Test User');
    act(() => startSession({ ...testUser, id: 'user-2', name: 'Other User' }));
    expect(screen.getByRole('status')).toHaveTextContent('Logged in as Other User');
    act(() => endSession());
    expect(screen.getByRole('status')).toHaveTextContent('You are logged out');
  });

  it('does not announce a session that has already started', () => {
    startSession(testUser);
    render(<SessionStatus />);
    expect(screen.getByRole('status')).toBeEmptyDOMElement();
  });
});
