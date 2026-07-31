import { useState, type ReactNode } from 'react';
import Header from './Header';
import Sidebar, { type NavRoute } from './Sidebar';

interface ShellProps {
  route: NavRoute;
  onNavigate: (route: NavRoute) => void;
  children: ReactNode;
}

export default function Shell({ route, onNavigate, children }: ShellProps) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex h-screen overflow-hidden bg-slate-100" style={{ fontFamily: "'Outfit', sans-serif" }}>
      <Sidebar
        route={route}
        onNavigate={onNavigate}
        collapsed={sidebarCollapsed}
        mobileOpen={mobileOpen}
        onMobileClose={() => setMobileOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Header
          route={route}
          sidebarCollapsed={sidebarCollapsed}
          onToggleSidebar={() => setSidebarCollapsed(c => !c)}
          onToggleMobileMenu={() => setMobileOpen(o => !o)}
          mobileOpen={mobileOpen}
        />
        <main className="flex-1 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
