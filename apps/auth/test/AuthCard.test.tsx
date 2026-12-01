import { screen } from '@testing-library/react';
import { currentUrl, renderAt } from '../../../jest/utils';
import { AuthCard, TextLink } from '../src/AuthCard';

describe('AuthCard', () => {
  it('shows its title, introduction and content', () => {
    renderAt(
      <AuthCard title="Card title" intro="Card introduction">
        <p>Card content</p>
      </AuthCard>,
    );
    expect(screen.getByRole('heading', { level: 1, name: 'Card title' })).toBeInTheDocument();
    expect(screen.getByText('Card introduction')).toBeInTheDocument();
    expect(screen.getByText('Card content')).toBeInTheDocument();
  });
});

describe('TextLink', () => {
  it('opens its destination', async () => {
    const { user } = renderAt(<TextLink to="/auth/signup">Sign up</TextLink>);
    await user.click(screen.getByRole('link', { name: 'Sign up' }));
    expect(currentUrl()).toBe('/auth/signup');
  });
});
