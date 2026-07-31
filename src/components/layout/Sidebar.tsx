import { useEffect, useRef } from 'react';
import { useAuth } from '../../contexts/AuthContext';

export type NavRoute =
  | 'dashboard'
  | 'queue'
  | 'appointments'
  | 'doctors'
  | 'board'
  | 'settings';

interface NavItem {
  id: NavRoute;
  label: string;
  icon: (active: boolean) => React.ReactNode;
  roles?: ('admin' | 'doctor' | 'staff')[];
}

const NAV_ITEMS: NavItem[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    icon: active => (
      <svg className={`w-4.5 h-4.5 ${active ? 'text-teal-400' : 'text-slate-500'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M4 5a1 1 0 011-1h4a1 1 0 011 1v5a1 1 0 01-1 1H5a1 1 0 01-1-1V5zm0 9a1 1 0 011-1h4a1 1 0 011 1v5a1 1 0 01-1 1H5a1 1 0 01-1-1v-5zm9-9a1 1 0 011-1h4a1 1 0 011 1v2a1 1 0 01-1 1h-4a1 1 0 01-1-1V5zm0 7a1 1 0 011-1h4a1 1 0 011 1v7a1 1 0 01-1 1h-4a1 1 0 01-1-1v-7z" />
      </svg>
    ),
  },
  {
    id: 'queue',
    label: 'Queue Management',
    icon: active => (
      <svg className={`w-4.5 h-4.5 ${active ? 'text-teal-400' : 'text-slate-500'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
      </svg>
    ),
    roles: ['admin', 'staff'],
  },
  {
    id: 'appointments',
    label: 'Appointments',
    icon: active => (
      <svg className={`w-4.5 h-4.5 ${active ? 'text-teal-400' : 'text-slate-500'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
      </svg>
    ),
  },
  {
    id: 'doctors',
    label: 'Doctor Console',
    icon: active => (
      <svg className={`w-4.5 h-4.5 ${active ? 'text-teal-400' : 'text-slate-500'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
      </svg>
    ),
    roles: ['admin', 'doctor'],
  },
  {
    id: 'board',
    label: 'Queue Board',
    icon: active => (
      <svg className={`w-4.5 h-4.5 ${active ? 'text-teal-400' : 'text-slate-500'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
      </svg>
    ),
  },
  {
    id: 'settings',
    label: 'Settings',
    icon: active => (
      <svg className={`w-4.5 h-4.5 ${active ? 'text-teal-400' : 'text-slate-500'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
      </svg>
    ),
  },
];

interface SidebarProps {
  route: NavRoute;
  onNavigate: (route: NavRoute) => void;
  collapsed: boolean;
  mobileOpen: boolean;
  onMobileClose: () => void;
}

export default function Sidebar({ route, onNavigate, collapsed, mobileOpen, onMobileClose }: SidebarProps) {
  const { user } = useAuth();
  const drawerRef = useRef<HTMLDivElement>(null);

  const visibleItems = NAV_ITEMS.filter(item =>
    !item.roles || (user && item.roles.includes(user.role))
  );

  // Close on Escape
  useEffect(() => {
    if (!mobileOpen) return;
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onMobileClose(); };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [mobileOpen, onMobileClose]);

  // Lock body scroll when mobile drawer open
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [mobileOpen]);

  // Focus trap
  useEffect(() => {
    if (mobileOpen && drawerRef.current) {
      const firstFocusable = drawerRef.current.querySelector<HTMLElement>('button, [href], input, select, [tabindex]:not([tabindex="-1"])');
      firstFocusable?.focus();
    }
  }, [mobileOpen]);

  const NavList = ({ onClick }: { onClick?: () => void }) => (
    <nav aria-label="Main navigation">
      <ul className="space-y-0.5 p-3">
        {visibleItems.map(item => {
          const isActive = route === item.id;
          return (
            <li key={item.id}>
              <button
                onClick={() => { onNavigate(item.id); onClick?.(); }}
                aria-current={isActive ? 'page' : undefined}
                className={[
                  'w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 group',
                  isActive
                    ? 'bg-teal-600/15 text-teal-300'
                    : 'text-slate-400 hover:bg-slate-800 hover:text-white',
                ].join(' ')}
                title={collapsed ? item.label : undefined}
              >
                <span className="shrink-0 w-[18px] h-[18px] flex items-center justify-center">
                  {item.icon(isActive)}
                </span>
                {!collapsed && (
                  <span className="truncate">{item.label}</span>
                )}
                {isActive && !collapsed && (
                  <span className="ml-auto w-1.5 h-1.5 rounded-full bg-teal-400 shrink-0" />
                )}
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside
        className={`hidden md:flex flex-col bg-slate-900 border-r border-slate-800 h-screen sticky top-0 transition-all duration-200 shrink-0 ${collapsed ? 'w-16' : 'w-56'}`}
        aria-label="Sidebar"
      >
        {/* Logo */}
        <div className={`flex items-center border-b border-slate-800 h-14 ${collapsed ? 'justify-center px-2' : 'gap-2.5 px-4'}`}>
          <div className="w-7 h-7 rounded-lg bg-teal-500 flex items-center justify-center text-sm shrink-0">🏥</div>
          {!collapsed && (
            <div className="overflow-hidden">
              <div className="text-white text-xs font-semibold leading-tight truncate">Mabini RHU</div>
              <div className="text-teal-400 text-[9px] uppercase tracking-widest truncate">Health IS</div>
            </div>
          )}
        </div>

        <div className="flex-1 overflow-y-auto overflow-x-hidden">
          <NavList />
        </div>

        {/* User mini-card */}
        {user && !collapsed && (
          <div className="border-t border-slate-800 p-3">
            <div className="flex items-center gap-2.5 px-2 py-2">
              <div className="w-7 h-7 rounded-full bg-teal-600 flex items-center justify-center text-xs font-bold text-white shrink-0">
                {user.name.charAt(0)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-white text-xs font-semibold truncate">{user.name}</div>
                <div className="text-slate-500 text-[10px] capitalize">{user.role}</div>
              </div>
            </div>
          </div>
        )}
      </aside>

      {/* Mobile overlay + drawer */}
      {mobileOpen && (
        <div className="md:hidden fixed inset-0 z-40 flex">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm transition-opacity"
            onClick={onMobileClose}
            aria-hidden="true"
          />

          {/* Drawer */}
          <div
            ref={drawerRef}
            role="dialog"
            aria-modal="true"
            aria-label="Navigation menu"
            className="relative z-50 w-72 bg-slate-900 h-full flex flex-col shadow-2xl animate-slide-in"
          >
            <div className="flex items-center justify-between border-b border-slate-800 px-4 h-14">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-teal-500 flex items-center justify-center text-sm">🏥</div>
                <span className="text-white text-sm font-semibold">Mabini RHU</span>
              </div>
              <button
                onClick={onMobileClose}
                aria-label="Close navigation"
                className="text-slate-400 hover:text-white transition-colors p-1"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="flex-1 overflow-y-auto">
              <NavList onClick={onMobileClose} />
            </div>

            {user && (
              <div className="border-t border-slate-800 p-4">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-teal-600 flex items-center justify-center text-sm font-bold text-white">
                    {user.name.charAt(0)}
                  </div>
                  <div>
                    <div className="text-white text-sm font-semibold">{user.name}</div>
                    <div className="text-slate-500 text-xs capitalize">{user.role}</div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
