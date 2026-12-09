import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  Briefcase, Code2, ExternalLink, FolderKanban, Images, LayoutDashboard, LogOut, Menu, Plug, UserRound, X,
} from 'lucide-react';
import { api, API_URL } from '../lib/api';
import { useAuth } from '../lib/auth';
import { cn } from './ui';

export const NAV = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/profile', label: 'Profile', icon: UserRound },
  { to: '/projects', label: 'Projects', icon: FolderKanban },
  { to: '/skills', label: 'Skills', icon: Code2 },
  { to: '/experience', label: 'Experience', icon: Briefcase },
  { to: '/media', label: 'Media Library', icon: Images },
  { to: '/integration', label: 'API & Integration', icon: Plug },
];

const PORTFOLIO_URL = 'https://hariharank.online';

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
  const color = { online: 'bg-emerald-400', degraded: 'bg-amber-400', offline: 'bg-rose-400', checking: 'bg-zinc-500' }[status];
  return (
    <div className="flex items-center gap-2 rounded-xl border border-white/[0.06] bg-ink-950/50 px-3 py-2.5">
      <span className="relative flex size-2">
        {status === 'online' && <span className={cn('absolute inline-flex size-full animate-ping rounded-full opacity-60', color)} />}
        <span className={cn('relative inline-flex size-2 rounded-full', color)} />
      </span>
      <div className="min-w-0 leading-tight">
        <p className="text-xs font-medium capitalize text-zinc-300">API {status}</p>
        <p className="truncate font-mono text-[10px] text-zinc-500">{API_URL.replace(/^https?:\/\//, '')}</p>
      </div>
    </div>
  );
}

function Sidebar({ onNavigate }) {
  const { logout } = useAuth();
  return (
    <div className="flex h-full flex-col gap-6 p-5">
      <div className="flex items-center gap-3 px-1">
        <img src="/favicon.svg" alt="" className="size-9" />
        <div className="leading-tight">
          <p className="text-sm font-bold text-white">Portfolio Studio</p>
          <p className="text-[11px] text-zinc-500">Admin console</p>
        </div>
      </div>

      <nav className="flex flex-1 flex-col gap-1">
        {NAV.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={onNavigate}
            className={({ isActive }) => cn(
              'group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all',
              isActive
                ? 'bg-gradient-to-r from-brand-500/20 to-transparent text-white'
                : 'text-zinc-400 hover:bg-white/[0.04] hover:text-zinc-100',
            )}
          >
            {({ isActive }) => (
              <>
                {isActive && <span className="absolute left-0 top-1/2 h-5 w-1 -translate-y-1/2 rounded-r-full bg-gradient-to-b from-brand-400 to-aqua-400" />}
                <Icon className={cn('size-[18px] transition', isActive ? 'text-brand-400' : 'text-zinc-500 group-hover:text-zinc-300')} />
                {label}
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
          className="flex items-center justify-between rounded-xl bg-gradient-to-r from-brand-600/20 to-aqua-400/10 px-3 py-2.5 text-xs font-medium text-zinc-200 ring-1 ring-white/10 transition hover:ring-brand-500/40"
        >
          View live portfolio <ExternalLink className="size-3.5" />
        </a>
        <ApiStatus />
        <button
          onClick={logout}
          className="flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-zinc-500 transition hover:bg-rose-500/10 hover:text-rose-300"
        >
          <LogOut className="size-[18px]" /> Sign out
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
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-white/[0.06] bg-ink-900/60 backdrop-blur-xl lg:block">
        <Sidebar />
      </aside>

      {/* mobile top bar */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-white/[0.06] bg-ink-950/80 px-4 py-3 backdrop-blur-xl lg:hidden">
        <div className="flex items-center gap-2">
          <img src="/favicon.svg" alt="" className="size-7" />
          <span className="text-sm font-bold text-white">Portfolio Studio</span>
        </div>
        <button onClick={() => setOpen(true)} className="cursor-pointer rounded-lg p-2 text-zinc-300 hover:bg-white/10" aria-label="Open menu">
          <Menu className="size-5" />
        </button>
      </header>
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-72 border-r border-white/10 bg-ink-900 animate-fade-up">
            <button onClick={() => setOpen(false)} className="absolute right-3 top-4 cursor-pointer rounded-lg p-2 text-zinc-400 hover:bg-white/10" aria-label="Close menu">
              <X className="size-5" />
            </button>
            <Sidebar onNavigate={() => setOpen(false)} />
          </aside>
        </div>
      )}

      <main className="lg:pl-64">
        <div key={pathname} className="mx-auto max-w-6xl px-4 py-8 sm:px-8 sm:py-10">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
