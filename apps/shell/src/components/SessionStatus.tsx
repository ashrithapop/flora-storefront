import { useSessionStore } from '@flora/store';
import { useState } from 'react';

/** Tells screen readers when the customer logs in or out. */
export function SessionStatus() {
  const user = useSessionStore((state) => state.user);
  const [previousId, setPreviousId] = useState(user?.id);
  const [message, setMessage] = useState('');

  if (user?.id !== previousId) {
    setPreviousId(user?.id);
    setMessage(user ? `Logged in as ${user.name}` : 'You are logged out');
  }

  return (
    <p role="status" className="shell:sr-only">
      {message}
    </p>
  );
}
