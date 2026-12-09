import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Briefcase, Building2, Calendar, ExternalLink, MapPin, Pencil, Plus, Trash2, X } from 'lucide-react';
import { useCollection } from '../lib/useCollection';
import { formatMonth, toDateInput } from '../lib/api';
import {
  Badge, Button, Card, ConfirmDialog, EmptyState, ErrorState, Field, ImageUpload, Input, Modal, PageHeader,
  Select, Skeletons, TagInput, Textarea, Toggle,
} from '../components/ui';

const TYPES = ['Full-time', 'Part-time', 'Contract', 'Freelance', 'Internship', 'Self-employed'];
const EMPTY = {
  company: '', role: '', employment_type: 'Full-time', location: '', company_url: '', logo_url: '',
  start_date: '', end_date: '', is_current: false, description: '', highlights: [], tech_stack: [],
};

function duration(start, end, current) {
  if (!start) return '';
  const s = new Date(start);
  const e = current || !end ? new Date() : new Date(end);
  let months = (e.getFullYear() - s.getFullYear()) * 12 + (e.getMonth() - s.getMonth()) + 1;
  months = Math.max(months, 1);
  const y = Math.floor(months / 12);
  const m = months % 12;
  return [y && `${y} yr${y > 1 ? 's' : ''}`, m && `${m} mo${m > 1 ? 's' : ''}`].filter(Boolean).join(' ');
}

function HighlightsEditor({ value, onChange }) {
  const [text, setText] = useState('');
  const add = () => { if (text.trim()) { onChange([...value, text.trim()]); setText(''); } };
  return (
    <div className="space-y-2">
      {value.map((h, i) => (
        <div key={i} className="group flex items-start gap-2 rounded-xl border border-white/80 dark:border-white/10 bg-pane/55 px-3 py-2 backdrop-blur-md">
          <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-brand-400" />
          <input value={h} onChange={(e) => onChange(value.map((x, j) => (j === i ? e.target.value : x)))}
            className="flex-1 bg-transparent text-sm text-zinc-800 outline-none" />
          <button type="button" onClick={() => onChange(value.filter((_, j) => j !== i))} className="cursor-pointer text-zinc-400 hover:text-rose-400"><X className="size-4" /></button>
        </div>
      ))}
      <div className="flex gap-2">
        <Input value={text} onChange={(e) => setText(e.target.value)} placeholder="e.g. Cut API latency by 40% by adding Redis caching"
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); add(); } }} />
        <Button type="button" variant="secondary" onClick={add} disabled={!text.trim()}><Plus className="size-4" /></Button>
      </div>
    </div>
  );
}

function ExperienceForm({ open, initial, onClose, onSave }) {
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    if (open) setForm(initial ? { ...EMPTY, ...initial, start_date: toDateInput(initial.start_date), end_date: toDateInput(initial.end_date) } : EMPTY);
  }, [open, initial]);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e?.target ? e.target.value : e }));

  const submit = async (e) => {
    e?.preventDefault();
    if (!form.company.trim()) return;
    setSaving(true);
    try {
      await onSave({ ...form, end_date: form.is_current ? null : form.end_date }, initial?.id);
      onClose();
    } catch { /* toast */ } finally { setSaving(false); }
  };

  return (
    <Modal open={open} onClose={onClose} wide title={initial ? 'Edit experience' : 'Add experience'} subtitle="Roles, internships and freelance work"
      footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button loading={saving} onClick={submit} disabled={!form.company.trim()}>{initial ? 'Save changes' : 'Add experience'}</Button></>}>
      <form onSubmit={submit} className="space-y-5">
        <div className="flex gap-4">
          <div className="w-24 shrink-0"><Field label="Logo"><ImageUpload value={form.logo_url} onChange={set('logo_url')} aspect="aspect-square" label="Logo" maxSize={400} /></Field></div>
          <div className="grid flex-1 gap-4 sm:grid-cols-2">
            <Field label="Job title *"><Input autoFocus value={form.role} onChange={set('role')} placeholder="Software Engineer" /></Field>
            <Field label="Company *"><Input value={form.company} onChange={set('company')} placeholder="Acme Inc." /></Field>
            <Field label="Employment type"><Select value={form.employment_type} onChange={set('employment_type')}>{TYPES.map((t) => <option key={t}>{t}</option>)}</Select></Field>
            <Field label="Location"><Input icon={MapPin} value={form.location} onChange={set('location')} placeholder="Remote / Chennai" /></Field>
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Start date"><Input type="date" value={form.start_date} onChange={set('start_date')} /></Field>
          <Field label="End date"><Input type="date" value={form.is_current ? '' : form.end_date} onChange={set('end_date')} disabled={form.is_current} /></Field>
          <Field label="Company website"><Input type="url" value={form.company_url} onChange={set('company_url')} placeholder="https://…" /></Field>
        </div>
        <Toggle checked={form.is_current} onChange={set('is_current')} label="I currently work here" description="End date will show as “Present”" />
        <Field label="Description"><Textarea rows={3} value={form.description} onChange={set('description')} placeholder="What the team does and what you own." /></Field>
        <Field label="Key achievements"><HighlightsEditor value={form.highlights} onChange={set('highlights')} /></Field>
        <Field label="Tech used"><TagInput value={form.tech_stack} onChange={set('tech_stack')} placeholder="React, AWS, PostgreSQL…" /></Field>
      </form>
    </Modal>
  );
}

export default function Experience() {
  const { items, loading, error, load, save, remove } = useCollection('experiences', 'Experience');
  const [params, setParams] = useSearchParams();
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);

  useEffect(() => {
    if (params.get('new')) { setEditing(null); setFormOpen(true); setParams({}, { replace: true }); }
  }, [params, setParams]);

  const sorted = [...items].sort((a, b) => (b.is_current - a.is_current) || String(b.start_date || '').localeCompare(String(a.start_date || '')));
  const openNew = () => { setEditing(null); setFormOpen(true); };

  return (
    <>
      <PageHeader icon={Briefcase} title="Work Experience" subtitle="Your career timeline — sorted automatically by date."
        actions={<Button onClick={openNew}><Plus className="size-4" />Add experience</Button>} />

      {error && <ErrorState message={error} onRetry={load} />}
      {loading && <div className="space-y-4"><Skeletons count={3} className="h-40" /></div>}
      {!loading && !error && items.length === 0 && (
        <EmptyState icon={Briefcase} title="No experience yet" text="Build your career timeline — jobs, internships and freelance gigs."
          action={<Button onClick={openNew}><Plus className="size-4" />Add your first role</Button>} />
      )}

      {sorted.length > 0 && (
        <div className="relative space-y-5 pl-8 sm:pl-10">
          <div className="absolute bottom-4 left-3 top-4 w-px bg-gradient-to-b from-brand-500 via-brand-200 to-transparent sm:left-4" />
          {sorted.map((x, i) => (
            <div key={x.id} className="relative animate-fade-up" style={{ animationDelay: `${i * 60}ms` }}>
              <span className={`absolute -left-[26px] top-7 size-3 rounded-full ring-4 ring-white sm:-left-[30px] ${x.is_current ? 'bg-accent-500 shadow-[0_0_0_6px] shadow-accent-300/60' : 'bg-brand-500'}`} />
              <Card className="group p-5 transition hover:border-brand-200 sm:p-6">
                <div className="flex gap-4">
                  <div className="grid size-12 shrink-0 place-items-center overflow-hidden rounded-xl bg-brand-50 ring-1 ring-zinc-200">
                    {x.logo_url ? <img src={x.logo_url} alt="" className="size-full object-cover" /> : <Building2 className="size-5 text-zinc-500" />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <h3 className="font-semibold text-zinc-900">{x.role || 'Untitled role'}</h3>
                        <p className="flex items-center gap-1.5 text-sm text-zinc-700">
                          {x.company}
                          {x.company_url && <a href={x.company_url} target="_blank" rel="noreferrer" className="text-zinc-500 hover:text-brand-700"><ExternalLink className="size-3.5" /></a>}
                          <span className="text-zinc-500">·</span><span className="text-zinc-500">{x.employment_type}</span>
                        </p>
                      </div>
                      <div className="flex items-center gap-1">
                        {x.is_current && <Badge color="green">Current</Badge>}
                        <Button variant="ghost" size="icon" onClick={() => { setEditing(x); setFormOpen(true); }} aria-label="Edit"><Pencil className="size-4" /></Button>
                        <Button variant="ghost" size="icon" onClick={() => setDeleting(x)} aria-label="Delete" className="hover:!text-rose-500"><Trash2 className="size-4" /></Button>
                      </div>
                    </div>
                    <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-zinc-500">
                      {x.start_date && <span className="flex items-center gap-1"><Calendar className="size-3.5" />{formatMonth(x.start_date)} – {x.is_current ? 'Present' : formatMonth(x.end_date) || '—'} · {duration(x.start_date, x.end_date, x.is_current)}</span>}
                      {x.location && <span className="flex items-center gap-1"><MapPin className="size-3.5" />{x.location}</span>}
                    </p>
                    {x.description && <p className="mt-3 text-sm leading-relaxed text-zinc-500">{x.description}</p>}
                    {x.highlights.length > 0 && (
                      <ul className="mt-3 space-y-1.5">
                        {x.highlights.map((h, j) => <li key={j} className="flex gap-2 text-sm text-zinc-700"><span className="mt-2 size-1 shrink-0 rounded-full bg-brand-400" />{h}</li>)}
                      </ul>
                    )}
                    {x.tech_stack.length > 0 && (
                      <div className="mt-4 flex flex-wrap gap-1.5">{x.tech_stack.map((t) => <span key={t} className="rounded-md bg-brand-50 px-2 py-0.5 font-mono text-[10px] text-zinc-500">{t}</span>)}</div>
                    )}
                  </div>
                </div>
              </Card>
            </div>
          ))}
        </div>
      )}

      <ExperienceForm open={formOpen} initial={editing} onClose={() => setFormOpen(false)} onSave={save} />
      <ConfirmDialog open={!!deleting} onClose={() => setDeleting(null)} title="Delete experience?"
        text={<>Remove <b className="text-zinc-800">{deleting?.role}</b> at <b className="text-zinc-800">{deleting?.company}</b>?</>} onConfirm={() => remove(deleting.id)} />
    </>
  );
}
