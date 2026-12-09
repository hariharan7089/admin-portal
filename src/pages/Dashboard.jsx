import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight, Briefcase, CheckCircle2, Circle, Code2, FolderKanban, HardDrive, LayoutDashboard, Plus, Star, UserRound,
} from 'lucide-react';
import { api, formatBytes, formatMonth } from '../lib/api';
import { Badge, Card, ErrorState, PageHeader, Skeletons } from '../components/ui';

function StatCard({ icon: Icon, label, value, sub, to, accent }) {
  return (
    <Link to={to} className="group">
      <Card className="relative overflow-hidden p-5 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:border-white/15">
        <div className={`pointer-events-none absolute -right-8 -top-8 size-28 rounded-full blur-2xl opacity-40 ${accent}`} />
        <div className="relative flex items-start justify-between">
          <div className="grid size-10 place-items-center rounded-xl bg-white/[0.05] ring-1 ring-white/10">
            <Icon className="size-5 text-zinc-200" />
          </div>
          <ArrowUpRight className="size-4 text-zinc-600 transition group-hover:text-zinc-300" />
        </div>
        <p className="relative mt-5 text-3xl font-bold tracking-tight text-white">{value}</p>
        <p className="relative mt-1 text-sm text-zinc-400">{label}</p>
        {sub && <p className="relative mt-3 text-xs text-zinc-500">{sub}</p>}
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
  const firstName = data?.profile?.full_name?.split(' ')[0];
  const { pct, checks } = completeness(data?.profile);
  const recent = data
    ? [...data.projects.map((x) => ({ ...x, kind: 'Project', name: x.title, to: '/projects' })),
       ...data.experiences.map((x) => ({ ...x, kind: 'Experience', name: `${x.role} · ${x.company}`, to: '/experience' }))]
      .sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at)).slice(0, 5)
    : [];

  return (
    <>
      <PageHeader
        icon={LayoutDashboard}
        title={<>{greet}{firstName ? ', ' : ''}<span className="text-gradient">{firstName}</span> 👋</>}
        subtitle="Here's a snapshot of your portfolio content."
      />

      {error && <ErrorState message={error} onRetry={load} />}

      {!error && !data && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"><Skeletons count={4} className="h-40" /></div>
      )}

      {data && (
        <div className="space-y-6 animate-fade-up">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard icon={FolderKanban} to="/projects" label="Projects" value={data.stats.projects}
              sub={`${data.stats.published_projects} published · ${data.stats.featured_projects} featured`} accent="bg-brand-500" />
            <StatCard icon={Code2} to="/skills" label="Skills" value={data.stats.skills}
              sub={`${data.stats.skill_categories} categories`} accent="bg-aqua-400" />
            <StatCard icon={Briefcase} to="/experience" label="Experience entries" value={data.stats.experiences}
              sub={data.profile?.years_experience ? `${data.profile.years_experience}+ years total` : 'Add your roles'} accent="bg-fuchsia-500" />
            <StatCard icon={HardDrive} to="/media" label="Uploaded files" value={data.stats.media}
              sub={formatBytes(Number(data.stats.media_bytes))} accent="bg-emerald-500" />
          </div>

          <div className="grid gap-6 lg:grid-cols-5">
            <Card className="p-6 lg:col-span-2">
              <div className="flex items-center gap-4">
                <div className="relative size-20 shrink-0">
                  <svg viewBox="0 0 36 36" className="size-20 -rotate-90">
                    <circle cx="18" cy="18" r="15.5" fill="none" stroke="rgba(255,255,255,.06)" strokeWidth="3" />
                    <circle cx="18" cy="18" r="15.5" fill="none" stroke="url(#pg)" strokeWidth="3" strokeLinecap="round"
                      strokeDasharray={`${(pct / 100) * 97.4} 97.4`} className="transition-all duration-700" />
                    <defs><linearGradient id="pg"><stop offset="0" stopColor="#8b5cf6" /><stop offset="1" stopColor="#22d3ee" /></linearGradient></defs>
                  </svg>
                  <span className="absolute inset-0 grid place-items-center text-lg font-bold text-white">{pct}%</span>
                </div>
                <div>
                  <h3 className="font-semibold text-white">Profile strength</h3>
                  <p className="text-xs text-zinc-500">Complete your profile to stand out.</p>
                </div>
              </div>
              <ul className="mt-5 grid grid-cols-2 gap-2">
                {checks.map(([label, ok]) => (
                  <li key={label} className="flex items-center gap-2 text-xs">
                    {ok ? <CheckCircle2 className="size-4 text-emerald-400" /> : <Circle className="size-4 text-zinc-600" />}
                    <span className={ok ? 'text-zinc-300' : 'text-zinc-500'}>{label}</span>
                  </li>
                ))}
              </ul>
              {pct < 100 && (
                <Link to="/profile" className="mt-5 inline-flex items-center gap-1 text-xs font-medium text-brand-400 hover:text-brand-300">
                  <UserRound className="size-3.5" /> Finish profile <ArrowUpRight className="size-3" />
                </Link>
              )}
            </Card>

            <Card className="p-6 lg:col-span-3">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="font-semibold text-white">Recently updated</h3>
                <div className="flex gap-2">
                  <Link to="/projects?new=1" className="inline-flex items-center gap-1 rounded-lg bg-white/[0.06] px-2.5 py-1.5 text-xs text-zinc-300 hover:bg-white/10"><Plus className="size-3.5" />Project</Link>
                  <Link to="/experience?new=1" className="inline-flex items-center gap-1 rounded-lg bg-white/[0.06] px-2.5 py-1.5 text-xs text-zinc-300 hover:bg-white/10"><Plus className="size-3.5" />Role</Link>
                </div>
              </div>
              {recent.length === 0 ? (
                <p className="py-10 text-center text-sm text-zinc-500">Nothing yet — add your first project or role.</p>
              ) : (
                <ul className="divide-y divide-white/[0.05]">
                  {recent.map((r) => (
                    <li key={r.kind + r.id}>
                      <Link to={r.to} className="flex items-center gap-3 rounded-lg py-3 transition hover:bg-white/[0.02]">
                        <div className="grid size-10 shrink-0 place-items-center overflow-hidden rounded-xl bg-white/[0.05] ring-1 ring-white/10">
                          {r.image_url || r.logo_url
                            ? <img src={r.image_url || r.logo_url} alt="" className="size-full object-cover" />
                            : r.kind === 'Project' ? <FolderKanban className="size-4 text-zinc-400" /> : <Briefcase className="size-4 text-zinc-400" />}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium text-zinc-200">{r.name}</p>
                          <p className="text-xs text-zinc-500">Updated {new Date(r.updated_at).toLocaleString()}</p>
                        </div>
                        {r.featured && <Star className="size-4 fill-amber-400 text-amber-400" />}
                        <Badge color={r.kind === 'Project' ? 'brand' : 'aqua'}>{r.kind}</Badge>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          </div>

          {data.experiences[0] && (
            <Card className="flex flex-wrap items-center justify-between gap-4 p-5">
              <div className="flex items-center gap-3">
                <Briefcase className="size-5 text-brand-400" />
                <p className="text-sm text-zinc-300">
                  Current headline role: <span className="font-semibold text-white">{data.experiences[0].role}</span> at{' '}
                  <span className="font-semibold text-white">{data.experiences[0].company}</span>
                  <span className="text-zinc-500"> · since {formatMonth(data.experiences[0].start_date)}</span>
                </p>
              </div>
              <Link to="/experience" className="text-xs font-medium text-brand-400 hover:text-brand-300">Manage →</Link>
            </Card>
          )}
        </div>
      )}
    </>
  );
}
