import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight, Briefcase, CheckCircle2, Circle, Code2, FileText, FolderKanban, HardDrive, MapPin, Plus, Sparkles, Star, UserRound,
} from 'lucide-react';
import { api, formatBytes, formatMonth } from '../lib/api';
import { Badge, Button, Card, ErrorState, Skeletons } from '../components/ui';

function StatCard({ icon: Icon, label, value, sub, to, tone, delay }) {
  const tones = {
    green: 'from-brand-600 to-brand-400 shadow-brand-500/40',
    lime: 'from-accent-500 to-accent-400 shadow-accent-500/40',
    teal: 'from-sky-500 to-cyan-400 shadow-sky-500/40',
    forest: 'from-[#3f2489] to-[#6a3ff5] shadow-[#3f2489]/40',
  };
  return (
    <Link to={to} className="group animate-fade-up" style={{ animationDelay: `${delay}ms` }}>
      <Card className="relative h-full overflow-hidden p-4 sm:p-5 transition-all duration-300 group-hover:-translate-y-1 group-hover:shadow-lift group-hover:border-brand-200">
        <div className="pointer-events-none absolute -right-10 -top-10 size-32 rounded-full bg-gradient-to-br from-brand-200/60 to-accent-300/40 blur-xl transition-transform duration-500 group-hover:scale-125" />
        <div className="relative flex items-start justify-between">
          <div className={`grid size-11 place-items-center rounded-xl bg-gradient-to-br text-white shadow-lg ${tones[tone]}`}>
            <Icon className="size-5" />
          </div>
          <span className="grid size-7 place-items-center rounded-full bg-pane/70 text-zinc-500 ring-1 ring-white dark:ring-white/10 backdrop-blur transition group-hover:bg-brand-600 group-hover:text-white group-hover:ring-brand-600">
            <ArrowUpRight className="size-3.5" />
          </span>
        </div>
        <p className="relative mt-4 text-3xl font-extrabold sm:mt-5 sm:text-4xl tracking-tight text-zinc-900">{value}</p>
        <p className="relative mt-0.5 text-sm font-semibold text-zinc-600">{label}</p>
        {sub && <p className="relative mt-3 border-t border-dashed border-brand-200/70 pt-3 text-xs text-zinc-500">{sub}</p>}
      </Card>
    </Link>
  );
}

function completeness(p) {
  if (!p) return { pct: 0, checks: [] };
  const checks = [
    ['Full name', !!p.full_name],
    ['Headline', !!p.headline],
    ['Profile photo', !!p.avatar_url],
    ['Bio (80+ chars)', (p.bio || '').length >= 80],
    ['Contact email', !!p.email],
    ['Location', !!p.location],
    ['Resume', !!p.resume_url],
    ['2+ social links', Object.values(p.socials || {}).filter(Boolean).length >= 2],
  ];
  return { pct: Math.round((checks.filter((c) => c[1]).length / checks.length) * 100), checks };
}

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  const load = () => {
    setError(null);
    Promise.all([api.stats(), api.getProfile(), api.list('projects'), api.list('experiences')])
      .then(([stats, profile, projects, experiences]) => setData({ stats, profile, projects, experiences }))
      .catch((e) => setError(e.message));
  };
  useEffect(load, []);

  const hour = new Date().getHours();
  const greet = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const p = data?.profile;
  const firstName = p?.full_name?.split(' ')[0];
  const { pct, checks } = completeness(p);
  const current = data?.experiences.find((x) => x.is_current) || data?.experiences[0];
  const recent = data
    ? [...data.projects.map((x) => ({ ...x, kind: 'Project', name: x.title, to: '/projects' })),
       ...data.experiences.map((x) => ({ ...x, kind: 'Experience', name: `${x.role} · ${x.company}`, to: '/experience' }))]
      .sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at)).slice(0, 5)
    : [];

  if (error) return <ErrorState message={error} onRetry={load} />;
  if (!data) {
    return (
      <div className="space-y-6">
        <div className="skeleton h-52" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"><Skeletons count={4} className="h-44" /></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* hero */}
      <section className="hero-gradient lg-rim on-brand relative overflow-hidden rounded-[32px] p-7 text-white shadow-lift sm:p-9 animate-fade-up">
        <div className="grid-bg-light absolute inset-0" />
        <div className="absolute -right-16 -top-16 size-64 rounded-full border border-white/15" />
        <div className="absolute -bottom-24 right-40 size-56 rounded-full border border-white/10" />
        <div className="relative flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
          <div className="max-w-xl">
            <p className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold ring-1 ring-white/25 backdrop-blur">
              <Sparkles className="size-3.5 text-accent-300" /> {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
            </p>
            <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">
              {greet}{firstName ? ',' : ''} <span className="text-accent-300">{firstName}</span> 👋
            </h1>
            <p className="mt-2 text-brand-50/85">
              Your portfolio has <b className="text-white">{data.stats.published_projects} live projects</b>, <b className="text-white">{data.stats.skills} skills</b> and <b className="text-white">{data.stats.experiences} roles</b>. Keep it fresh!
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              <Link to="/projects?new=1"><Button variant="white"><Plus className="size-4" />New project</Button></Link>
              <Link to="/experience?new=1"><Button variant="light"><Briefcase className="size-4" />Add role</Button></Link>
              <Link to="/profile"><Button variant="light"><UserRound className="size-4" />Edit profile</Button></Link>
            </div>
          </div>

          <div className="glass-tint flex items-center gap-4 rounded-[24px] p-4 md:w-72 md:flex-col md:text-center">
            <div className="relative shrink-0">
              {p.avatar_url
                ? <img src={p.avatar_url} alt="" className="size-16 rounded-2xl object-cover object-top ring-4 ring-white/30 md:size-24" />
                : <div className="grid size-16 place-items-center rounded-2xl bg-white/20 text-2xl font-bold md:size-24">{(p.full_name || '?')[0]}</div>}
              {p.available && <span className="absolute -bottom-1 -right-1 size-4 rounded-full bg-emerald-400 ring-4 ring-brand-700" />}
            </div>
            <div className="min-w-0">
              <p className="truncate font-bold">{p.full_name || 'Your name'}</p>
              <p className="truncate text-sm text-brand-50/80">{p.headline || 'Add a headline'}</p>
              {p.location && <p className="mt-1 flex items-center gap-1 text-xs text-brand-50/70 md:justify-center"><MapPin className="size-3" />{p.location}</p>}
            </div>
          </div>
        </div>
      </section>

      {/* stats */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard icon={FolderKanban} to="/projects" label="Projects" value={data.stats.projects} tone="green" delay={60}
          sub={`${data.stats.published_projects} published · ${data.stats.featured_projects} featured`} />
        <StatCard icon={Code2} to="/skills" label="Skills" value={data.stats.skills} tone="lime" delay={120}
          sub={`${data.stats.skill_categories} categories`} />
        <StatCard icon={Briefcase} to="/experience" label="Experience" value={data.stats.experiences} tone="teal" delay={180}
          sub={p.years_experience ? `${p.years_experience}+ years total` : 'Add your roles'} />
        <StatCard icon={HardDrive} to="/media" label="Uploaded files" value={data.stats.media} tone="forest" delay={240}
          sub={formatBytes(Number(data.stats.media_bytes))} />
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        {/* profile strength */}
        <Card className="p-6 lg:col-span-2 animate-fade-up" style={{ animationDelay: '280ms' }}>
          <div className="flex items-center gap-5">
            <div className="relative size-24 shrink-0">
              <svg viewBox="0 0 36 36" className="size-24 -rotate-90">
                <circle cx="18" cy="18" r="15.5" fill="none" className="stroke-pane/70" strokeWidth="3.5" />
                <circle cx="18" cy="18" r="15.5" fill="none" stroke="url(#pg)" strokeWidth="3.5" strokeLinecap="round"
                  strokeDasharray={`${(pct / 100) * 97.4} 97.4`} className="transition-all duration-700" />
                <defs><linearGradient id="pg"><stop offset="0" stopColor="#7c5cff" /><stop offset="1" stopColor="#ec4899" /></linearGradient></defs>
              </svg>
              <span className="absolute inset-0 grid place-items-center text-xl font-extrabold text-zinc-900">{pct}%</span>
            </div>
            <div>
              <h3 className="font-bold text-zinc-900">Profile strength</h3>
              <p className="text-xs text-zinc-500">{pct === 100 ? 'Excellent — your profile is complete!' : 'Complete your profile to stand out.'}</p>
              {pct === 100 && <Badge color="green" className="mt-2">★ All-star profile</Badge>}
            </div>
          </div>
          <ul className="mt-6 grid grid-cols-2 gap-2">
            {checks.map(([label, ok]) => (
              <li key={label} className={`flex items-center gap-2 rounded-lg px-2 py-1.5 text-xs ${ok ? 'bg-brand-100/50' : 'bg-pane/45'}`}>
                {ok ? <CheckCircle2 className="size-4 text-brand-600" /> : <Circle className="size-4 text-zinc-300" />}
                <span className={ok ? 'font-medium text-zinc-700' : 'text-zinc-400'}>{label}</span>
              </li>
            ))}
          </ul>
          {pct < 100 && (
            <Link to="/profile" className="mt-5 inline-flex items-center gap-1 text-xs font-bold text-brand-700 hover:text-brand-600">
              Finish profile <ArrowUpRight className="size-3.5" />
            </Link>
          )}
        </Card>

        {/* recent */}
        <Card className="p-6 lg:col-span-3 animate-fade-up" style={{ animationDelay: '340ms' }}>
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-bold text-zinc-900">Recently updated</h3>
            <Link to="/projects" className="text-xs font-bold text-brand-700 hover:text-brand-600">View all →</Link>
          </div>
          {recent.length === 0 ? (
            <p className="py-10 text-center text-sm text-zinc-500">Nothing yet — add your first project or role.</p>
          ) : (
            <ul className="space-y-1">
              {recent.map((r) => (
                <li key={r.kind + r.id}>
                  <Link to={r.to} className="group flex items-center gap-3 rounded-xl p-2.5 transition hover:bg-pane/60">
                    <div className="grid size-11 shrink-0 place-items-center overflow-hidden rounded-xl bg-brand-50 ring-1 ring-brand-100">
                      {r.image_url || r.logo_url
                        ? <img src={r.image_url || r.logo_url} alt="" className="size-full object-cover" />
                        : r.kind === 'Project' ? <FolderKanban className="size-4 text-brand-600" /> : <Briefcase className="size-4 text-brand-600" />}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-zinc-800 group-hover:text-brand-800">{r.name}</p>
                      <p className="text-xs text-zinc-500">Updated {new Date(r.updated_at).toLocaleString()}</p>
                    </div>
                    {r.featured && <Star className="size-4 fill-amber-400 text-amber-400" />}
                    <Badge color={r.kind === 'Project' ? 'green' : 'aqua'}>{r.kind}</Badge>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {current && (
          <Card className="flex items-center gap-4 p-5 animate-fade-up" style={{ animationDelay: '400ms' }}>
            <div className="grid size-12 shrink-0 place-items-center rounded-xl bg-brand-50 ring-1 ring-brand-100">
              {current.logo_url ? <img src={current.logo_url} alt="" className="size-full rounded-xl object-cover" /> : <Briefcase className="size-5 text-brand-600" />}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-bold uppercase tracking-wider text-brand-600">{current.is_current ? 'Currently' : 'Latest role'}</p>
              <p className="truncate text-sm font-bold text-zinc-900">{current.role} · {current.company}</p>
              <p className="text-xs text-zinc-500">Since {formatMonth(current.start_date)}</p>
            </div>
            <Link to="/experience" className="text-xs font-bold text-brand-700 hover:text-brand-600">Manage →</Link>
          </Card>
        )}
        <Card className="flex items-center gap-4 p-5 animate-fade-up" style={{ animationDelay: '440ms' }}>
          <div className="grid size-12 shrink-0 place-items-center rounded-xl bg-accent-50 ring-1 ring-accent-200"><FileText className="size-5 text-accent-700" /></div>
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-bold uppercase tracking-wider text-accent-700">Resume</p>
            <p className="truncate text-sm font-bold text-zinc-900">{p.resume_url ? 'Uploaded & linked' : 'No resume uploaded'}</p>
            <p className="text-xs text-zinc-500">Shown as “Download CV” on your site</p>
          </div>
          {p.resume_url
            ? <a href={p.resume_url} target="_blank" rel="noreferrer" className="text-xs font-bold text-brand-700 hover:text-brand-600">Open →</a>
            : <Link to="/profile" className="text-xs font-bold text-brand-700">Upload →</Link>}
        </Card>
      </div>
    </div>
  );
}
