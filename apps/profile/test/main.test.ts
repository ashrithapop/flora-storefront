import { waitFor } from '@testing-library/react';

const mockBootstrap = jest.fn();
jest.mock('../src/bootstrap', () => {
  mockBootstrap();
  return {};
});

describe('main', () => {
  it('loads bootstrap asynchronously, so shared packages are ready first', async () => {
    jest.requireActual('../src/main');
    expect(mockBootstrap).not.toHaveBeenCalled();
    await waitFor(() => expect(mockBootstrap).toHaveBeenCalledTimes(1));
  });
});
