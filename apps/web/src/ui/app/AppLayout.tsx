import { Outlet } from 'react-router-dom';
import { Button } from '../components/Button';
import { useAuth } from '../providers/AuthProvider';

export function AppLayout() {
  const { logout } = useAuth();
  return (
    <div>
      <header>
        <strong>arthsaathi</strong>
        <Button type="button" onClick={logout}>
          Log out
        </Button>
      </header>
      <main>
        <Outlet />
      </main>
    </div>
  );
}
