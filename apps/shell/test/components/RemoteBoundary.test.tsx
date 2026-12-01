import { render, screen } from '@testing-library/react';
import { lazy } from 'react';
import type { ComponentType } from 'react';
import { RemoteBoundary } from '../../src/components/RemoteBoundary';

describe('RemoteBoundary', () => {
  it('shows a working remote', () => {
    render(<RemoteBoundary name="Home">Home remote</RemoteBoundary>);
    expect(screen.getByText('Home remote')).toBeInTheDocument();
  });

  it('shows a loading message while the remote loads', () => {
    const PendingRemote = lazy(
      () => new Promise<{ default: ComponentType }>(() => undefined),
    );
    render(
      <RemoteBoundary name="Home">
        <PendingRemote />
      </RemoteBoundary>,
    );
    expect(screen.getByRole('status')).toHaveTextContent('Loading Home…');
  });

  it('shows an error if the remote fails to load, without affecting other content', async () => {
    const log = jest.spyOn(console, 'error').mockImplementation(() => undefined);
    const error = new Error('Remote is offline');
    const OfflineRemote = lazy(() => Promise.reject<{ default: ComponentType }>(error));
    render(
      <>
        <p>Shell content</p>
        <RemoteBoundary name="Home">
          <OfflineRemote />
        </RemoteBoundary>
      </>,
    );
    expect(await screen.findByRole('alert')).toHaveTextContent(
      "Home isn't available right now",
    );
    expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument();
    expect(screen.getByText('Shell content')).toBeInTheDocument();
    expect(log).toHaveBeenCalledWith('The Home app failed.', error, expect.any(String));
  });

  it('shows an error if the remote crashes', () => {
    jest.spyOn(console, 'error').mockImplementation(() => undefined);
    function BrokenRemote(): never {
      throw new Error('Remote crashed');
    }
    render(
      <RemoteBoundary name="Checkout">
        <BrokenRemote />
      </RemoteBoundary>,
    );
    expect(screen.getByRole('alert')).toHaveTextContent("Checkout isn't available right now");
  });
});
