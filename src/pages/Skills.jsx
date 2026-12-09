import { useEffect, useMemo, useState } from 'react';
import { Code2, GripVertical, Pencil, Plus, Trash2, Zap } from 'lucide-react';
import { useCollection } from '../lib/useCollection';
import {
  Button, Card, ConfirmDialog, EmptyState, ErrorState, Field, Input, Modal, PageHeader, Skeletons, cn, useDragSort,
} from '../components/ui';

const DEFAULT_CATEGORIES = ['Frontend', 'Backend', 'Database', 'DevOps & Cloud', 'Mobile', 'Tools', 'Languages', 'Soft Skills'];

const levelLabel = (n) => (n >= 90 ? 'Expert' : n >= 75 ? 'Advanced' : n >= 50 ? 'Intermediate' : 'Beginner');

/** icon can be an image URL or a simpleicons.org slug like "react" */
export function SkillIcon({ icon, name, className = 'size-5' }) {
  const [broken, setBroken] = useState(false);
  if (!icon || broken) {
    return <span className="text-[11px] font-bold text-brand-700">{(name || '?').slice(0, 2).toUpperCase()}</span>;
  }
  const src = /^https?:\/\//.test(icon) ? icon : `https://cdn.simpleicons.org/${icon.toLowerCase()}`;
  return <img src={src} alt="" className={className} onError={() => setBroken(true)} />;
}

function SkillForm({ open, initial, defaultCategory, categories, onClose, onSave }) {
  const [form, setForm] = useState({ name: '', category: '', level: 75, icon: '' });
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    if (open) setForm(initial ? { ...initial } : { name: '', category: defaultCategory || 'Frontend', level: 75, icon: '' });
  }, [open, initial, defaultCategory]);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e?.preventDefault();
    if (!form.name.trim()) return;
    setSaving(true);
    try {
      await onSave({ ...form, level: Number(form.level) }, initial?.id);
      onClose();
    } catch { /* toast */ } finally { setSaving(false); }
  };

  return (
    <Modal open={open} onClose={onClose} title={initial ? 'Edit skill' : 'Add skill'}
      footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button loading={saving} onClick={submit} disabled={!form.name.trim()}>{initial ? 'Save' : 'Add skill'}</Button></>}>
      <form onSubmit={submit} className="space-y-4">
        <div className="flex items-end gap-3">
          <div className="grid size-11 shrink-0 place-items-center rounded-xl bg-brand-50 ring-1 ring-zinc-200"><SkillIcon icon={form.icon} name={form.name} className="size-6" /></div>
          <Field label="Skill name *" className="flex-1"><Input autoFocus value={form.name} onChange={set('name')} placeholder="React" /></Field>
        </div>
        <Field label="Category">
          <Input list="skill-cats" value={form.category} onChange={set('category')} />
          <datalist id="skill-cats">{categories.map((c) => <option key={c} value={c} />)}</datalist>
        </Field>
        <Field label="Icon" hint={<>A <a className="text-brand-600 hover:underline" href="https://simpleicons.org" target="_blank" rel="noreferrer">simpleicons.org</a> slug (e.g. <code>react</code>, <code>nodedotjs</code>) or an image URL.</>}>
          <Input value={form.icon} onChange={set('icon')} placeholder="react" />
        </Field>
        <Field label="Proficiency" counter={<span className="font-semibold text-brand-700">{form.level}% · {levelLabel(form.level)}</span>}>
          <input type="range" min="0" max="100" step="5" value={form.level} onChange={set('level')} className="w-full cursor-pointer" />
        </Field>
      </form>
    </Modal>
  );
}

export default function Skills() {
  const { items, loading, error, load, save, remove, patch, reorder } = useCollection('skills', 'Skill');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [defaultCat, setDefaultCat] = useState('');
  const [deleting, setDeleting] = useState(null);
  const [quick, setQuick] = useState('');
  const { bind, dragId, overId } = useDragSort(items, reorder);

  const categories = useMemo(() => [...new Set([...items.map((s) => s.category), ...DEFAULT_CATEGORIES])], [items]);
  const groups = useMemo(() => {
    const map = new Map();
    for (const s of items) {
      if (!map.has(s.category)) map.set(s.category, []);
      map.get(s.category).push(s);
    }
    return [...map.entries()];
  }, [items]);

  // quick add: "React, TypeScript, Node.js @Frontend"
  const quickAdd = async (e) => {
    e.preventDefault();
    const [names, cat] = quick.split('@');
    const list = names.split(',').map((s) => s.trim()).filter(Boolean);
    if (!list.length) return;
    for (const name of list) {
      await save({ name, category: cat?.trim() || 'Other', level: 75, sort_order: items.length }).catch(() => {});
    }
    setQuick('');
  };

  const openAdd = (cat) => { setEditing(null); setDefaultCat(cat); setFormOpen(true); };

  return (
    <>
      <PageHeader icon={Code2} title="Skills" subtitle="Group your skills by category and set proficiency levels."
        actions={<Button onClick={() => openAdd('')}><Plus className="size-4" />Add skill</Button>} />

      <Card className="mb-6 p-4">
        <form onSubmit={quickAdd} className="flex flex-col gap-3 sm:flex-row">
          <div className="flex-1"><Input icon={Zap} value={quick} onChange={(e) => setQuick(e.target.value)} placeholder="Quick add: React, TypeScript, Tailwind CSS @Frontend" /></div>
          <Button type="submit" variant="secondary" disabled={!quick.trim()}>Add all</Button>
        </form>
        <p className="mt-2 text-[11px] text-zinc-500">Comma-separate several skills; use <code className="text-zinc-500">@Category</code> to set the group.</p>
      </Card>

      {error && <ErrorState message={error} onRetry={load} />}
      {loading && <div className="grid gap-5 md:grid-cols-2"><Skeletons count={4} className="h-56" /></div>}
      {!loading && !error && items.length === 0 && (
        <EmptyState icon={Code2} title="No skills yet" text="Add the technologies and strengths you want recruiters to see." action={<Button onClick={() => openAdd('')}><Plus className="size-4" />Add your first skill</Button>} />
      )}

      <div className="grid gap-5 md:grid-cols-2">
        {groups.map(([cat, skills], gi) => (
          <Card key={cat} className="p-5 animate-fade-up" style={{ animationDelay: `${gi * 60}ms` }}>
            <div className="mb-4 flex items-center justify-between">
              <h3 className="flex items-center gap-2 font-semibold text-zinc-900">
                {cat}<span className="rounded-full bg-brand-100/70 px-2 py-0.5 text-[11px] font-semibold text-brand-700">{skills.length}</span>
              </h3>
              <Button variant="ghost" size="sm" onClick={() => openAdd(cat)}><Plus className="size-3.5" />Add</Button>
            </div>
            <ul className="space-y-1">
              {skills.map((s) => (
                <li key={s.id} {...bind(s.id)}
                  className={cn('group flex items-center gap-3 rounded-xl px-2 py-2 transition hover:bg-brand-50/60',
                    dragId === s.id && 'opacity-40', overId === s.id && dragId !== s.id && 'ring-1 ring-brand-500')}>
                  <GripVertical className="size-4 shrink-0 cursor-grab text-zinc-300 group-hover:text-zinc-400" />
                  <div className="grid size-9 shrink-0 place-items-center rounded-lg bg-brand-50/60 ring-1 ring-zinc-200"><SkillIcon icon={s.icon} name={s.name} /></div>
                  <div className="min-w-0 flex-1">
                    <div className="mb-1.5 flex items-center justify-between text-sm">
                      <span className="truncate font-medium text-zinc-800">{s.name}</span>
                      <span className="text-[11px] text-zinc-500">{levelLabel(s.level)} · {s.level}%</span>
                    </div>
                    <div className="relative h-1.5 overflow-hidden rounded-full bg-pane/70 shadow-[inset_0_1px_2px_rgb(36_19_79/0.12)] dark:shadow-[inset_0_1px_2px_rgb(0_0_0/0.5)]">
                      <div className="h-full rounded-full bg-gradient-to-r from-brand-500 to-accent-400 transition-all duration-500" style={{ width: `${s.level}%` }} />
                      <input type="range" min="0" max="100" step="5" defaultValue={s.level} title="Drag to adjust"
                        onMouseUp={(e) => +e.target.value !== s.level && patch(s.id, { level: +e.target.value })}
                        onTouchEnd={(e) => +e.target.value !== s.level && patch(s.id, { level: +e.target.value })}
                        onKeyUp={(e) => +e.target.value !== s.level && patch(s.id, { level: +e.target.value })}
                        className="absolute inset-0 w-full cursor-pointer opacity-0" />
                    </div>
                  </div>
                  <div className="flex opacity-0 transition group-hover:opacity-100">
                    <Button variant="ghost" size="icon" onClick={() => { setEditing(s); setFormOpen(true); }} aria-label="Edit"><Pencil className="size-3.5" /></Button>
                    <Button variant="ghost" size="icon" onClick={() => setDeleting(s)} aria-label="Delete" className="hover:!text-rose-500"><Trash2 className="size-3.5" /></Button>
                  </div>
                </li>
              ))}
            </ul>
          </Card>
        ))}
      </div>

      <SkillForm open={formOpen} initial={editing} defaultCategory={defaultCat} categories={categories} onClose={() => setFormOpen(false)} onSave={save} />
      <ConfirmDialog open={!!deleting} onClose={() => setDeleting(null)} title="Delete skill?"
        text={<>Remove <b className="text-zinc-800">{deleting?.name}</b> from your skills?</>} onConfirm={() => remove(deleting.id)} />
    </>
  );
}
