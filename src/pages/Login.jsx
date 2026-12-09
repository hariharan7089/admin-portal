import { useState } from 'react';
import { ArrowRight, Briefcase, CheckCircle2, Code2, Eye, EyeOff, FolderKanban, KeyRound, ShieldCheck, UserRound } from 'lucide-react';
import { useAuth } from '../lib/auth';
import { Button } from '../components/ui';
import ThemeToggle from '../components/ThemeToggle';

const FEATURES = [
  [UserRound, 'Profile, photo & resume'],
  [FolderKanban, 'Projects with live links'],
  [Code2, 'Skills & proficiency'],
  [Briefcase, 'Career timeline'],
];

export default function Login() {
  const { login } = useAuth();
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await login(password);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex min-h-full">
      {/* brand panel */}
      <div className="hero-gradient lg-rim on-brand relative m-3 hidden w-[46%] overflow-hidden rounded-[36px] p-12 text-white lg:flex lg:flex-col">
        <div className="grid-bg-light absolute inset-0" />
        <div className="absolute -right-24 top-24 size-72 rounded-full border border-white/15" />
        <div className="absolute -right-10 top-40 size-40 rounded-full border border-white/10" />

        <div className="relative flex items-center gap-3">
          <div className="grid size-11 place-items-center rounded-xl bg-white shadow-xl shadow-black/20">
            <img src="/favicon.svg" alt="" className="size-8" />
          </div>
          <span className="text-lg font-extrabold tracking-tight">Portfolio Studio</span>
        </div>

        <div className="relative my-auto max-w-md">
          <p className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold ring-1 ring-white/25 backdrop-blur">
            <span className="size-1.5 rounded-full bg-accent-400" /> One place for your whole story
          </p>
          <h2 className="text-4xl font-extrabold leading-tight tracking-tight">
            Keep your portfolio <span className="text-accent-300">fresh</span>, without touching code.
          </h2>
          <p className="mt-4 text-brand-50/85">Edit once here — your website updates instantly through your API.</p>

          <ul className="mt-8 grid grid-cols-2 gap-3">
            {FEATURES.map(([Icon, label], i) => (
              <li key={label} className="glass-tint flex items-center gap-3 rounded-[20px] p-3 animate-fade-up" style={{ animationDelay: `${150 + i * 80}ms` }}>
                <span className="grid size-9 place-items-center rounded-xl bg-white text-brand-700"><Icon className="size-4" /></span>
                <span className="text-sm font-semibold">{label}</span>
              </li>
            ))}
          </ul>
        </div>

        <p className="relative flex items-center gap-2 text-xs text-brand-50/70">
          <ShieldCheck className="size-4" /> Protected admin area · sessions expire after 12 hours
        </p>
      </div>

      {/* form */}
      <div className="relative flex flex-1 items-center justify-center px-5 py-12">
        <div className="pointer-events-none absolute right-10 top-10 size-64 rounded-full bg-brand-200/40 blur-3xl" />
        <div className="pointer-events-none absolute bottom-10 left-10 size-56 rounded-full bg-accent-300/40 blur-3xl" />

        <div className="absolute right-5 top-5"><ThemeToggle compact /></div>
        <div className="relative w-full max-w-sm animate-pop">
          <div className="mb-8 lg:hidden">
            <img src="/favicon.svg" alt="" className="mb-4 size-12" />
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-zinc-900">Welcome back 👋</h1>
          <p className="mt-2 text-sm text-zinc-500">Sign in to manage your <span className="font-semibold text-brand-700">portfolio</span>.</p>

          <form onSubmit={submit} className="glass-strong mt-8 rounded-[32px] p-6">
            <label className="mb-2 block text-xs font-semibold text-zinc-600" htmlFor="pw">Admin password</label>
            <div className="relative">
              <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 z-10 size-4 -translate-y-1/2 text-zinc-400" />
              <input
                id="pw"
                type={show ? 'text' : 'password'}
                autoFocus
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="relative w-full rounded-[14px] border border-zinc-300/80 dark:border-white/10 bg-white/90 dark:bg-pane/50 backdrop-blur-xl py-3 pl-10 pr-11 text-sm text-zinc-900 outline-none transition placeholder:text-zinc-400 focus:border-brand-500 focus:ring-4 focus:ring-brand-500/15"
              />
              <button
                type="button"
                onClick={() => setShow((s) => !s)}
                className="absolute right-2 top-1/2 z-10 -translate-y-1/2 cursor-pointer rounded-lg p-1.5 text-zinc-400 hover:text-brand-700"
                aria-label={show ? 'Hide password' : 'Show password'}
              >
                {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
            </div>

            {error && (
              <p className="mt-3 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-600 animate-fade-up">{error}</p>
            )}

            <Button type="submit" loading={busy} disabled={!password} className="mt-5 h-12 w-full justify-center text-[15px]">
              Sign in <ArrowRight className="size-4" />
            </Button>
          </form>

          <p className="mt-6 flex items-center justify-center gap-1.5 text-xs text-zinc-500">
            <CheckCircle2 className="size-4 text-brand-500" /> Changes go live on your portfolio instantly
          </p>
        </div>
      </div>
    </div>
  );
}
