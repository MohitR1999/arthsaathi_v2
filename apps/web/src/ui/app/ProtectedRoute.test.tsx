import { screen } from '@testing-library/react';
import { buildFakeServices } from '../test/fakes';
import { renderRouter } from '../test/render';
import { ProtectedRoute } from './ProtectedRoute';

const routes = [
  { element: <ProtectedRoute />, children: [{ index: true, element: <div>secret</div> }] },
  { path: '/login', element: <div>login screen</div> },
];

describe('ProtectedRoute', () => {
  it('redirects to /login when there is no token', () => {
    renderRouter(routes, { services: buildFakeServices(), initialToken: null });
    expect(screen.getByText('login screen')).toBeInTheDocument();
    expect(screen.queryByText('secret')).not.toBeInTheDocument();
  });

  it('renders the protected content when a token is present', () => {
    renderRouter(routes, { services: buildFakeServices(), initialToken: 'tok-1' });
    expect(screen.getByText('secret')).toBeInTheDocument();
  });
});
