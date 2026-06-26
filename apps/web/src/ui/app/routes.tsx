import type { RouteObject } from 'react-router-dom';
import { ChatPage } from '../pages/ChatPage';
import { ChecklistPage } from '../pages/ChecklistPage';
import { DashboardPage } from '../pages/DashboardPage';
import { ExplainPage } from '../pages/ExplainPage';
import { LoginPage } from '../pages/LoginPage';
import { NotFoundPage } from '../pages/NotFoundPage';
import { SimulatePage } from '../pages/SimulatePage';
import { UploadPage } from '../pages/UploadPage';
import { AppLayout } from './AppLayout';
import { ProtectedRoute } from './ProtectedRoute';
import { RootLayout } from './RootLayout';

/** Shared route table — used by createBrowserRouter (prod) and createMemoryRouter (tests). */
export const routes: RouteObject[] = [
  {
    element: <RootLayout />,
    children: [
      { path: '/login', element: <LoginPage /> },
      {
        element: <ProtectedRoute />,
        children: [
          {
            element: <AppLayout />,
            children: [
              { index: true, element: <DashboardPage /> },
              { path: 'upload', element: <UploadPage /> },
              { path: 'chat', element: <ChatPage /> },
              { path: 'explain', element: <ExplainPage /> },
              { path: 'simulate', element: <SimulatePage /> },
              { path: 'checklist', element: <ChecklistPage /> },
            ],
          },
        ],
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
];
