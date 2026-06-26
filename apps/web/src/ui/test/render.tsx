import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render } from '@testing-library/react';
import { type RouteObject, RouterProvider, createMemoryRouter } from 'react-router-dom';
import { type Services, buildContainer } from '../../config/container';
import { AuthProvider } from '../providers/AuthProvider';
import { ServicesProvider } from '../providers/ServicesContext';

/**
 * Renders a route table inside all providers. Pass `services` (fakes) for
 * component tests, or omit it to use the real container (integration tests).
 */
export function renderRouter(
  routes: RouteObject[],
  opts: { services?: Services; initialToken?: string | null; initialEntries?: string[] } = {},
) {
  const services = opts.services ?? buildContainer();
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 } } });
  const router = createMemoryRouter(routes, {
    initialEntries: opts.initialEntries ?? ['/'],
    future: {
      v7_relativeSplatPath: true,
      v7_fetcherPersist: true,
      v7_normalizeFormMethod: true,
      v7_partialHydration: true,
      v7_skipActionErrorRevalidation: true,
    },
  });

  const utils = render(
    <ServicesProvider services={services}>
      <QueryClientProvider client={queryClient}>
        <AuthProvider initialToken={opts.initialToken}>
          <RouterProvider router={router} future={{ v7_startTransition: true }} />
        </AuthProvider>
      </QueryClientProvider>
    </ServicesProvider>,
  );

  return { ...utils, services };
}
