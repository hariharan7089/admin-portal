import { useEffect, useMemo, useRef, useState } from 'react';
import { AtSign, FileText, Globe, Loader2, Mail, MapPin, Phone, Save, Undo2, Upload, UserRound } from 'lucide-react';
import { Github, Instagram, Linkedin, XTwitter, Youtube } from '../components/brands';
import { toast } from 'sonner';
import { api } from '../lib/api';
import { Button, Card, ErrorState, Field, ImageUpload, Input, PageHeader, Skeletons, Textarea, Toggle } from '../components/ui';

const SOCIALS = [
  { key: 'github', label: 'GitHub', icon: Github, placeholder: 'https://github.com/username' },
  { key: 'linkedin', label: 'LinkedIn', icon: Linkedin, placeholder: 'https://linkedin.com/in/username' },
  { key: 'twitter', label: 'X / Twitter', icon: XTwitter, placeholder: 'https://x.com/username' },
  { key: 'instagram', label: 'Instagram', icon: Instagram, placeholder: 'https://instagram.com/username' },
  { key: 'youtube', label: 'YouTube', icon: Youtube, placeholder: 'https://youtube.com/@channel' },
  { key: 'website', label: 'Website / Blog', icon: Globe, placeholder: 'https://…' },
];

const EMPTY = {
  full_name: '', headline: '', tagline: '', bio: '', email: '', phone: '', location: '',
  avatar_url: '', resume_url: '', years_experience: 0, available: true, socials: {},
};

function ResumeUpload({ value, onChange }) {
  const ref = useRef(null);
  const [busy, setBusy] = useState(false);
  const pick = async (file) => {
    if (!file) return;
    setBusy(true);
    try {
      const res = await api.upload(file);
      onChange(res.url);
      toast.success('Resume uploaded');
    } catch (e) {
      toast.error(e.message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="flex items-center gap-3 rounded-xl border border-white/[0.06] bg-ink-950/40 p-3">
      <div className="grid size-10 place-items-center rounded-lg bg-rose-500/10"><FileText className="size-5 text-rose-300" /></div>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-zinc-200">Resume / CV</p>
        {value
          ? <a href={value} target="_blank" rel="noreferrer" className="block truncate text-xs text-brand-400 hover:underline">{value}</a>
          : <p className="text-xs text-zinc-500">PDF, up to 8 MB</p>}
      </div>
      <input ref={ref} type="file" accept="application/pdf" hidden onChange={(e) => { pick(e.target.files?.[0]); e.target.value = ''; }} />
      {value && <Button variant="ghost" size="sm" onClick={() => onChange('')}>Remove</Button>}
      <Button variant="secondary" size="sm" onClick={() => ref.current?.click()} disabled={busy}>
        {busy ? <Loader2 className="size-3.5 animate-spin" /> : <Upload className="size-3.5" />} {value ? 'Replace' : 'Upload'}
      </Button>
    </div>
  );
}

export default function Profile() {
  const [form, setForm] = useState(null);
  const [initial, setInitial] = useState(null);
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = () => {
    setError(null);
    api.getProfile()
      .then((p) => { const v = { ...EMPTY, ...p, socials: p.socials || {} }; setForm(v); setInitial(v); })
      .catch((e) => setError(e.message));
  };
  useEffect(load, []);

  const dirty = useMemo(() => form && JSON.stringify(form) !== JSON.stringify(initial), [form, initial]);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e?.target ? e.target.value : e }));
  const setSocial = (k) => (e) => setForm((f) => ({ ...f, socials: { ...f.socials, [k]: e.target.value } }));

  const save = async () => {
    setSaving(true);
    try {
      const saved = await api.saveProfile(form);
      const v = { ...EMPTY, ...saved, socials: saved.socials || {} };
      setForm(v);
      setInitial(v);
      toast.success('Profile saved — live on your portfolio');
    } catch (e) {
      toast.error(e.message);
    } finally {
      setSaving(false);
    }
  };

  // Ctrl/Cmd + S to save
  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 's') { e.preventDefault(); if (dirty && !saving) save(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  if (error) return <><PageHeader icon={UserRound} title="Profile" /><ErrorState message={error} onRetry={load} /></>;
  if (!form) return <><PageHeader icon={UserRound} title="Profile" /><div className="grid gap-6 lg:grid-cols-3"><Skeletons count={2} className="h-96" /></div></>;

  return (
    <>
      <PageHeader icon={UserRound} title="Profile" subtitle="Your identity, bio, contact details and social links." />

      <div className="grid gap-6 pb-24 lg:grid-cols-3">
        {/* left: avatar + preview */}
        <div className="space-y-6 lg:sticky lg:top-8 lg:self-start">
          <Card className="p-6 animate-fade-up">
            <div className="mx-auto w-44">
              <ImageUpload value={form.avatar_url} onChange={set('avatar_url')} aspect="aspect-square" round label="Upload photo" maxSize={800} />
            </div>
            <div className="mt-5 text-center">
              <h3 className="text-lg font-bold text-white">{form.full_name || 'Your Name'}</h3>
              <p className="text-sm text-gradient font-medium">{form.headline || 'Your headline'}</p>
              {form.location && <p className="mt-2 flex items-center justify-center gap-1 text-xs text-zinc-500"><MapPin className="size-3.5" />{form.location}</p>}
              {form.available && (
                <span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300 ring-1 ring-emerald-500/20">
                  <span className="size-1.5 rounded-full bg-emerald-400" /> Open to opportunities
                </span>
              )}
            </div>
            <div className="mt-4 flex justify-center gap-2">
              {SOCIALS.filter((s) => form.socials[s.key]).map(({ key, icon: Icon }) => (
                <a key={key} href={form.socials[key]} target="_blank" rel="noreferrer" className="grid size-9 place-items-center rounded-xl bg-white/[0.05] text-zinc-400 ring-1 ring-white/10 transition hover:text-white">
                  <Icon className="size-4" />
                </a>
              ))}
            </div>
          </Card>
          <Card className="space-y-3 p-5">
            <Toggle checked={form.available} onChange={set('available')} label="Available for work" description="Show an 'open to work' badge" />
            <ResumeUpload value={form.resume_url} onChange={set('resume_url')} />
          </Card>
        </div>

        {/* right: form */}
        <div className="space-y-6 lg:col-span-2">
          <Card className="p-6 animate-fade-up">
            <h3 className="mb-5 text-sm font-semibold uppercase tracking-wider text-zinc-500">Basics</h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Full name"><Input value={form.full_name} onChange={set('full_name')} placeholder="Hariharan K" /></Field>
              <Field label="Headline"><Input value={form.headline} onChange={set('headline')} placeholder="Full-Stack Developer" /></Field>
              <Field label="Tagline" className="sm:col-span-2" hint="A short punchy line for your hero section.">
                <Input value={form.tagline} onChange={set('tagline')} placeholder="I build fast, delightful web products." />
              </Field>
              <Field label="About / Bio" className="sm:col-span-2" counter={<span className="text-zinc-600">{form.bio.length} chars</span>}>
                <Textarea rows={6} value={form.bio} onChange={set('bio')} placeholder="Tell visitors who you are, what you do and what you care about…" />
              </Field>
              <Field label="Years of experience">
                <Input type="number" min="0" step="0.5" value={form.years_experience} onChange={set('years_experience')} />
              </Field>
              <Field label="Location"><Input icon={MapPin} value={form.location} onChange={set('location')} placeholder="Chennai, India" /></Field>
            </div>
          </Card>

          <Card className="p-6">
            <h3 className="mb-5 text-sm font-semibold uppercase tracking-wider text-zinc-500">Contact</h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Email"><Input icon={Mail} type="email" value={form.email} onChange={set('email')} placeholder="you@example.com" /></Field>
              <Field label="Phone"><Input icon={Phone} value={form.phone} onChange={set('phone')} placeholder="+91 …" /></Field>
            </div>
          </Card>

          <Card className="p-6">
            <h3 className="mb-5 text-sm font-semibold uppercase tracking-wider text-zinc-500">Social links</h3>
            <div className="grid gap-4 sm:grid-cols-2">
              {SOCIALS.map(({ key, label, icon, placeholder }) => (
                <Field key={key} label={label}>
                  <Input icon={icon || AtSign} type="url" value={form.socials[key] || ''} onChange={setSocial(key)} placeholder={placeholder} />
                </Field>
              ))}
            </div>
          </Card>
        </div>
      </div>

      {/* sticky save bar */}
      <div className={`fixed inset-x-0 bottom-0 z-20 transition-all duration-300 lg:left-64 ${dirty ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-full opacity-0'}`}>
        <div className="mx-auto mb-4 flex max-w-3xl items-center justify-between gap-3 rounded-2xl border border-white/10 bg-ink-850/90 px-5 py-3 shadow-2xl shadow-black/50 backdrop-blur-xl mx-4 sm:mx-auto">
          <p className="text-sm text-zinc-300"><span className="mr-2 inline-block size-2 rounded-full bg-amber-400" />Unsaved changes <span className="hidden text-xs text-zinc-500 sm:inline">· Ctrl+S to save</span></p>
          <div className="flex gap-2">
            <Button variant="ghost" size="sm" onClick={() => setForm(initial)}><Undo2 className="size-3.5" />Discard</Button>
            <Button size="sm" loading={saving} onClick={save}><Save className="size-3.5" />Save changes</Button>
          </div>
        </div>
      </div>
    </>
  );
}
