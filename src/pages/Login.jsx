import { useState } from 'react';
import { ArrowRight, Eye, EyeOff, KeyRound, Sparkles } from 'lucide-react';
import { useAuth } from '../lib/auth';
import { Button } from '../components/ui';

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
    <div className="grid-bg relative flex min-h-full items-center justify-center overflow-hidden px-4 py-12">
      <div className="pointer-events-none absolute -top-40 left-1/2 size-[36rem] -translate-x-1/2 rounded-full bg-brand-600/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 right-0 size-[28rem] rounded-full bg-aqua-400/10 blur-3xl" />

      <div className="relative w-full max-w-md animate-pop">
        <div className="mb-8 text-center">
          <img src="/favicon.svg" alt="" className="mx-auto mb-5 size-14 drop-shadow-[0_0_30px_rgba(139,92,246,.5)]" />
          <h1 className="text-3xl font-extrabold tracking-tight text-white">
            Portfolio <span className="text-gradient">Studio</span>
          </h1>
          <p className="mt-2 text-sm text-zinc-400">Manage your profile, projects, skills & experience in one place.</p>
        </div>

        <form onSubmit={submit} className="glass rounded-3xl p-7 shadow-2xl shadow-black/40">
          <label className="mb-2 block text-xs font-medium text-zinc-400" htmlFor="pw">Admin password</label>
          <div className="relative">
            <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-zinc-500" />
            <input
              id="pw"
              type={show ? 'text' : 'password'}
              autoFocus
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              className="w-full rounded-xl border border-white/[0.08] bg-ink-950/60 py-3 pl-10 pr-11 text-sm text-white outline-none transition placeholder:text-zinc-600 focus:border-brand-500/60 focus:ring-4 focus:ring-brand-500/10"
            />
            <button
              type="button"
              onClick={() => setShow((s) => !s)}
              className="absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer rounded-lg p-1.5 text-zinc-500 hover:text-zinc-200"
              aria-label={show ? 'Hide password' : 'Show password'}
            >
              {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>

          {error && (
            <p className="mt-3 rounded-xl border border-rose-500/20 bg-rose-500/10 px-3 py-2 text-xs text-rose-300 animate-fade-up">{error}</p>
          )}

          <Button type="submit" loading={busy} disabled={!password} className="mt-5 h-11 w-full justify-center">
            Sign in <ArrowRight className="size-4" />
          </Button>
        </form>

        <p className="mt-6 flex items-center justify-center gap-1.5 text-xs text-zinc-600">
          <Sparkles className="size-3.5" /> Changes publish instantly to your portfolio
        </p>
      </div>
    </div>
  );
}
