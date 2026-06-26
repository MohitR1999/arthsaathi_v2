import {
  BookOpen,
  Calculator,
  LayoutDashboard,
  ListChecks,
  LogOut,
  MessageSquare,
  Upload,
  Wallet,
} from 'lucide-react';
import { NavLink, Outlet } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { cn } from '@/lib/utils';
import { useAuth } from '../providers/AuthProvider';

const NAV = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/upload', label: 'Upload', icon: Upload, end: false },
  { to: '/chat', label: 'Chat', icon: MessageSquare, end: false },
  { to: '/explain', label: 'Explain', icon: BookOpen, end: false },
  { to: '/simulate', label: 'Simulate', icon: Calculator, end: false },
  { to: '/checklist', label: 'Checklist', icon: ListChecks, end: false },
];

export function AppLayout() {
  const { logout } = useAuth();

  return (
    <div className="bg-background text-foreground flex min-h-screen w-full">
      <aside className="bg-sidebar text-sidebar-foreground hidden w-64 shrink-0 flex-col border-r md:flex">
        <div className="flex h-14 items-center gap-2 px-4">
          <div className="bg-sidebar-primary text-sidebar-primary-foreground flex size-8 items-center justify-center rounded-lg">
            <Wallet className="size-4" />
          </div>
          <span className="font-semibold">arthsaathi</span>
        </div>
        <Separator className="bg-sidebar-border" />

        <nav className="flex-1 space-y-1 p-2">
          <p className="text-muted-foreground px-3 pt-2 pb-1 text-xs font-medium">Workspace</p>
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                    : 'text-muted-foreground hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground',
                )
              }
            >
              <item.icon className="size-4" />
              {item.label}
            </NavLink>
          ))}
        </nav>

        <Separator className="bg-sidebar-border" />
        <div className="p-2">
          <Button
            variant="ghost"
            className="text-muted-foreground hover:text-foreground w-full justify-start gap-3"
            onClick={logout}
          >
            <LogOut className="size-4" />
            Log out
          </Button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 items-center gap-3 border-b px-4 md:px-6">
          <span className="font-semibold">Financial Wellness</span>
          <span className="text-muted-foreground hidden text-sm sm:inline">
            Understand your pay &amp; tax
          </span>
          <Button
            variant="outline"
            size="sm"
            className="ml-auto md:hidden"
            onClick={logout}
          >
            Log out
          </Button>
        </header>
        <main className="flex-1 overflow-auto p-4 md:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
