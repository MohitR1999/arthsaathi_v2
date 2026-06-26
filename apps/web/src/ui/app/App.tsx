import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useState } from 'react';
import { RouterProvider, createBrowserRouter } from 'react-router-dom';
import { buildContainer } from '../../config/container';
import { AuthProvider } from '../providers/AuthProvider';
import { ServicesProvider } from '../providers/ServicesContext';
import { routes } from './routes';

/** The real application: production providers + browser router over the shared routes. */
export function App() {
  const [services] = useState(buildContainer);
  const [queryClient] = useState(() => new QueryClient());
  const [router] = useState(() => createBrowserRouter(routes));

  return (
    <ServicesProvider services={services}>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <RouterProvider router={router} />
        </AuthProvider>
      </QueryClientProvider>
    </ServicesProvider>
  );
}
