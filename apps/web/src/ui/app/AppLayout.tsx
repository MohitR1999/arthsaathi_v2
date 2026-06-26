import { Link, Outlet } from 'react-router-dom';
import { Button } from '../components/Button';
import { useAuth } from '../providers/AuthProvider';

export function AppLayout() {
  const { logout } = useAuth();
  return (
    <div>
      <header>
        <strong>arthsaathi</strong>
        <nav>
          <Link to="/">Dashboard</Link>
          <Link to="/upload">Upload</Link>
          <Link to="/chat">Chat</Link>
          <Link to="/explain">Explain</Link>
          <Link to="/simulate">Simulate</Link>
          <Link to="/checklist">Checklist</Link>
        </nav>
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
