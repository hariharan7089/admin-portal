import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  Briefcase, Code2, ExternalLink, FolderKanban, Images, LayoutDashboard, LogOut, Menu, Plug, UserRound, X,
} from 'lucide-react';
import { api, API_URL } from '../lib/api';
import { useAuth } from '../lib/auth';
import { cn } from './ui';
import ThemeToggle from './ThemeToggle';

export const NAV = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/profile', label: 'Profile', icon: UserRound },
  { to: '/projects', label: 'Projects', icon: FolderKanban },
  { to: '/skills', label: 'Skills', icon: Code2 },
  { to: '/experience', label: 'Experience', icon: Briefcase },
  { to: '/media', label: 'Media Library', icon: Images },
  { to: '/integration', label: 'API & Integration', icon: Plug },
];

const PORTFOLIO_URL = 'https://www.hariharank.online';

function ApiStatus() {
  const [status, setStatus] = useState('checking');
  useEffect(() => {
    let alive = true;
    const check = () => api.health()
      .then((r) => alive && setStatus(r?.db === 'connected' ? 'online' : 'degraded'))
      .catch(() => alive && setStatus('offline'));
    check();
    const t = setInterval(check, 60_000);
    return () => { alive = false; clearInterval(t); };
  }, []);
  const color = { online: 'bg-emerald-400', degraded: 'bg-amber-400', offline: 'bg-rose-400', checking: 'bg-white/40' }[status];
  return (
    <div className="glass-tint flex items-center gap-2.5 rounded-[18px] px-3.5 py-2.5">
      <span className="relative flex size-2">
        {status === 'online' && <span className={cn('absolute inline-flex size-full animate-ping rounded-full opacity-70', color)} />}
        <span className={cn('relative inline-flex size-2 rounded-full', color)} />
      </span>
      <div className="min-w-0 leading-tight">
        <p className="text-xs font-semibold capitalize text-white">API {status}</p>
        <p className="truncate font-mono text-[10px] text-brand-200/70">{API_URL.replace(/^https?:\/\//, '')}</p>
      </div>
    </div>
  );
}

function Sidebar({ onNavigate }) {
  const { logout } = useAuth();
  return (
    <div className="flex h-full flex-col gap-7 p-5">
      <div className="flex items-center gap-3 px-1 pt-1">
        <div className="glass-strong grid size-10 place-items-center rounded-[13px]">
          <img src="/favicon.svg" alt="" className="size-7" />
        </div>
        <div className="leading-tight">
          <p className="text-[15px] font-extrabold tracking-tight text-white">Portfolio Studio</p>
          <p className="text-[11px] font-medium text-brand-200/80">Admin console</p>
        </div>
      </div>

      <nav className="flex flex-1 flex-col gap-1">
        <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-brand-200/50">Manage</p>
        {NAV.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={onNavigate}
            className={({ isActive }) => cn(
              'lg-press group flex items-center gap-3 rounded-full px-2 py-1.5 text-sm font-semibold transition-all duration-300',
              isActive
                ? 'lg-rim bg-white/85 text-[#4b27af] shadow-[inset_0_1px_1px_rgb(255_255_255),0_8px_20px_-10px_rgb(0_0_0/0.5)] backdrop-blur-xl dark:bg-white/15 dark:text-white dark:shadow-[inset_0_1px_1px_rgb(255_255_255/0.25),0_8px_20px_-10px_rgb(0_0_0/0.7)]'
                : 'text-brand-50/80 hover:bg-white/10 hover:text-white',
            )}
          >
            {({ isActive }) => (
              <>
                <span className={cn('grid size-8 place-items-center rounded-full transition',
                  isActive ? 'bg-gradient-to-b from-[#a48bff] to-brand-600 text-white shadow-[inset_0_1px_1px_rgb(255_255_255/0.6),0_4px_10px_-3px_rgb(124_92_255/0.7)]' : 'bg-white/[0.08] text-brand-100/90 group-hover:bg-white/15')}>
                  <Icon className="size-4" />
                </span>
                {label}
                {isActive && <span className="ml-auto mr-2 size-1.5 rounded-full bg-brand-500" />}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="flex flex-col gap-2">
        <a
          href={PORTFOLIO_URL}
          target="_blank"
          rel="noreferrer"
          className="lg-rim lg-press group relative overflow-hidden rounded-[20px] bg-gradient-to-br from-accent-400/90 to-brand-400/90 px-4 py-3 text-brand-950 shadow-[inset_0_1px_1px_rgb(255_255_255/0.7),0_10px_24px_-12px_rgb(0_0_0/0.5)] backdrop-blur-xl"
        >
          <p className="text-xs font-extrabold">View live portfolio</p>
          <p className="text-[10px] font-medium opacity-75">See your changes in action</p>
          <ExternalLink className="absolute right-3 top-1/2 size-4 -translate-y-1/2 transition group-hover:translate-x-0.5" />
        </a>
        <ThemeToggle onGreen />
        <ApiStatus />
        <button
          onClick={logout}
          className="lg-press flex cursor-pointer items-center gap-3 rounded-full px-3.5 py-2.5 text-sm font-semibold text-brand-100/70 transition hover:bg-rose-500/15 hover:text-rose-200"
        >
          <LogOut className="size-4" /> Sign out
        </button>
      </div>
    </div>
  );
}

export default function Layout() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo({ top: 0 }); }, [pathname]);

  return (
    <div className="min-h-full">
      {/* floating glass sidebar (desktop) */}
      <aside className="glass-brand on-brand fixed bottom-3 left-3 top-3 z-30 hidden w-64 overflow-y-auto rounded-[30px] lg:block">
        <Sidebar />
      </aside>

      {/* mobile: floating glass top bar */}
      <header className="sticky top-0 z-30 px-3 pt-3 lg:hidden">
        <div className="glass-strong flex items-center justify-between rounded-full py-2 pl-3 pr-2">
          <div className="flex items-center gap-2">
            <img src="/favicon.svg" alt="" className="size-8" />
            <span className="text-sm font-extrabold text-zinc-900">Portfolio Studio</span>
          </div>
          <div className="flex items-center gap-1.5">
            <ThemeToggle compact />
            <button onClick={() => setOpen(true)} className="glass-clear lg-press grid size-9 cursor-pointer place-items-center rounded-full text-zinc-700" aria-label="Open menu">
              <Menu className="size-[18px]" />
            </button>
          </div>
        </div>
      </header>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/20 backdrop-blur-[6px]" onClick={() => setOpen(false)} />
          <aside className="glass-brand on-brand absolute bottom-3 left-3 top-3 w-72 overflow-y-auto rounded-[30px] animate-pop">
            <button onClick={() => setOpen(false)} className="glass-tint lg-press absolute right-4 top-5 grid size-9 cursor-pointer place-items-center rounded-full text-white" aria-label="Close menu">
              <X className="size-4" />
            </button>
            <Sidebar onNavigate={() => setOpen(false)} />
          </aside>
        </div>
      )}

      <main className="pb-28 lg:pb-0 lg:pl-[17.5rem]">
        <div key={pathname} className="mx-auto max-w-6xl px-4 py-6 sm:px-8 sm:py-10">
          <Outlet />
        </div>
      </main>

      {/* mobile: iOS-style floating tab bar */}
      <nav className="fixed inset-x-3 bottom-3 z-30 lg:hidden">
        <div className="glass-strong mx-auto flex max-w-md items-center justify-between rounded-full p-1.5">
          {NAV.slice(0, 5).map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end}
              className={({ isActive }) => cn(
                'lg-press flex flex-1 flex-col items-center gap-0.5 rounded-full py-1.5 text-[10px] font-semibold transition-all duration-300',
                isActive ? 'bg-brand-500/15 text-brand-700 shadow-[inset_0_1px_1px_rgb(255_255_255/0.8)]' : 'text-zinc-500',
              )}>
              <Icon className="size-[22px]" strokeWidth={2.1} />
              {label}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  );
}
