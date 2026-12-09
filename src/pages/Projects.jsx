import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Eye, EyeOff, FolderKanban, GripVertical, ImageOff, Link2, Pencil, Plus, Search, Star, Trash2,
} from 'lucide-react';
import { Github } from '../components/brands';
import { useCollection } from '../lib/useCollection';
import { formatMonth, toDateInput } from '../lib/api';
import {
  Badge, Button, Card, ConfirmDialog, EmptyState, ErrorState, Field, ImageUpload, Input, Modal, PageHeader,
  Skeletons, TagInput, Textarea, Toggle, cn, useDragSort,
} from '../components/ui';

const EMPTY = {
  title: '', slug: '', summary: '', description: '', category: '', tech_stack: [], image_url: '',
  live_url: '', repo_url: '', featured: false, published: true, start_date: '', end_date: '',
};

const slugify = (s) => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

function ProjectForm({ open, initial, onClose, onSave, categories, techs }) {
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [slugTouched, setSlugTouched] = useState(false);

  useEffect(() => {
    if (open) {
      setForm(initial ? { ...EMPTY, ...initial, start_date: toDateInput(initial.start_date), end_date: toDateInput(initial.end_date) } : EMPTY);
      setSlugTouched(Boolean(initial?.slug));
    }
  }, [open, initial]);

  const set = (k) => (e) => setForm((f) => {
    const v = e?.target ? e.target.value : e;
    const next = { ...f, [k]: v };
    if (k === 'title' && !slugTouched) next.slug = slugify(v);
    return next;
  });

  const submit = async (e) => {
    e?.preventDefault();
    if (!form.title.trim()) return;
    setSaving(true);
    try {
      await onSave(form, initial?.id);
      onClose();
    } catch { /* toast shown */ } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      wide
      title={initial ? 'Edit project' : 'New project'}
      subtitle={initial ? `Last updated ${new Date(initial.updated_at).toLocaleString()}` : 'Showcase something you built'}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button onClick={submit} loading={saving} disabled={!form.title.trim()}>{initial ? 'Save changes' : 'Create project'}</Button>
        </>
      }
    >
      <form onSubmit={submit} className="grid gap-5 md:grid-cols-5">
        <div className="space-y-4 md:col-span-2">
          <Field label="Cover image">
            <ImageUpload value={form.image_url} onChange={set('image_url')} />
          </Field>
          <Toggle checked={form.published} onChange={set('published')} label="Published" description="Visible on your portfolio" />
          <Toggle checked={form.featured} onChange={set('featured')} label="Featured" description="Highlight on the homepage" />
          <div className="grid grid-cols-2 gap-3">
            <Field label="Started"><Input type="date" value={form.start_date} onChange={set('start_date')} /></Field>
            <Field label="Finished"><Input type="date" value={form.end_date} onChange={set('end_date')} /></Field>
          </div>
        </div>
        <div className="space-y-4 md:col-span-3">
          <Field label="Title *"><Input autoFocus value={form.title} onChange={set('title')} placeholder="Realtime chat app" /></Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Slug"><Input value={form.slug} onChange={(e) => { setSlugTouched(true); set('slug')(e); }} placeholder="realtime-chat-app" className="font-mono text-xs" /></Field>
            <Field label="Category">
              <Input list="project-cats" value={form.category} onChange={set('category')} placeholder="Web App" />
              <datalist id="project-cats">{categories.map((c) => <option key={c} value={c} />)}</datalist>
            </Field>
          </div>
          <Field label="Short summary" counter={<span className={form.summary.length > 160 ? 'text-amber-400' : 'text-zinc-500'}>{form.summary.length}/160</span>}>
            <Input value={form.summary} onChange={set('summary')} placeholder="One line that sells it" />
          </Field>
          <Field label="Description" hint="Problem, your approach, results. Markdown is fine.">
            <Textarea rows={5} value={form.description} onChange={set('description')} />
          </Field>
          <Field label="Tech stack"><TagInput value={form.tech_stack} onChange={set('tech_stack')} suggestions={techs} placeholder="React, Node.js, Supabase…" /></Field>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Live URL"><Input icon={Link2} type="url" value={form.live_url} onChange={set('live_url')} placeholder="https://…" /></Field>
            <Field label="Repository"><Input icon={Github} type="url" value={form.repo_url} onChange={set('repo_url')} placeholder="https://github.com/…" /></Field>
          </div>
        </div>
      </form>
    </Modal>
  );
}

export default function Projects() {
  const { items, loading, error, load, save, remove, patch, reorder } = useCollection('projects', 'Project');
  const [params, setParams] = useSearchParams();
  const [editing, setEditing] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    if (params.get('new')) { setEditing(null); setFormOpen(true); setParams({}, { replace: true }); }
  }, [params, setParams]);

  const categories = useMemo(() => [...new Set(items.map((p) => p.category).filter(Boolean))], [items]);
  const techs = useMemo(() => [...new Set(items.flatMap((p) => p.tech_stack))].sort(), [items]);

  const visible = items.filter((p) => {
    if (filter === 'published' && !p.published) return false;
    if (filter === 'draft' && p.published) return false;
    if (filter === 'featured' && !p.featured) return false;
    const q = query.toLowerCase();
    return !q || [p.title, p.summary, p.category, ...p.tech_stack].join(' ').toLowerCase().includes(q);
  });
  const canDrag = filter === 'all' && !query;
  const { bind, dragId, overId } = useDragSort(items, reorder);

  const openNew = () => { setEditing(null); setFormOpen(true); };
  const FILTERS = [
    ['all', `All ${items.length}`],
    ['published', `Published ${items.filter((p) => p.published).length}`],
    ['draft', `Drafts ${items.filter((p) => !p.published).length}`],
    ['featured', `Featured ${items.filter((p) => p.featured).length}`],
  ];

  return (
    <>
      <PageHeader
        icon={FolderKanban}
        title="Projects"
        subtitle="Add, edit, feature and reorder the work you showcase."
        actions={<Button onClick={openNew}><Plus className="size-4" />New project</Button>}
      />

      {items.length > 0 && (
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="glass flex gap-1 rounded-xl p-1">
            {FILTERS.map(([k, label]) => (
              <button key={k} onClick={() => setFilter(k)}
                className={cn('cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold transition', filter === k ? 'bg-brand-600 text-white shadow-md shadow-brand-600/30' : 'text-zinc-500 hover:text-brand-700')}>
                {label}
              </button>
            ))}
          </div>
          <div className="sm:w-72"><Input icon={Search} value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search title, tech, category…" /></div>
        </div>
      )}

      {error && <ErrorState message={error} onRetry={load} />}
      {loading && <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3"><Skeletons count={6} className="h-72" /></div>}

      {!loading && !error && items.length === 0 && (
        <EmptyState icon={FolderKanban} title="No projects yet" text="Your best work deserves a spotlight. Add your first project to get started."
          action={<Button onClick={openNew}><Plus className="size-4" />Add a project</Button>} />
      )}

      {!loading && visible.length > 0 && (
        <>
          {canDrag && items.length > 1 && <p className="mb-3 flex items-center gap-1 text-xs text-zinc-500"><GripVertical className="size-3.5" />Drag cards to change the order on your portfolio</p>}
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {visible.map((p, i) => (
              <Card
                key={p.id}
                {...(canDrag ? bind(p.id) : {})}
                style={{ animationDelay: `${i * 40}ms` }}
                className={cn(
                  'group flex flex-col overflow-hidden transition-all duration-300 animate-fade-up hover:-translate-y-1 hover:border-brand-200 hover:shadow-xl hover:shadow-brand-900/20',
                  dragId === p.id && 'opacity-40', overId === p.id && dragId !== p.id && 'ring-2 ring-brand-500',
                  canDrag && 'cursor-grab active:cursor-grabbing',
                )}
              >
                <div className="relative aspect-video overflow-hidden bg-zinc-50">
                  {p.image_url
                    ? <img src={p.image_url} alt="" className="size-full object-cover transition duration-500 group-hover:scale-105" draggable={false} />
                    : <div className="grid-bg grid size-full place-items-center"><ImageOff className="size-8 text-zinc-300" /></div>}
                  <div className="absolute left-3 top-3 flex gap-1.5">
                    {!p.published && <Badge color="amber" className="backdrop-blur">Draft</Badge>}
                    {p.category && <Badge color="green" className="bg-pane/95 backdrop-blur">{p.category}</Badge>}
                  </div>
                  <div className="absolute right-3 top-3 flex gap-1.5">
                    <button title={p.featured ? 'Unfeature' : 'Feature'} onClick={() => patch(p.id, { featured: !p.featured })}
                      className="grid size-8 cursor-pointer place-items-center rounded-lg bg-pane/90 backdrop-blur transition hover:bg-pane">
                      <Star className={cn('size-4', p.featured ? 'fill-amber-400 text-amber-400' : 'text-zinc-300')} />
                    </button>
                    <button title={p.published ? 'Unpublish' : 'Publish'} onClick={() => patch(p.id, { published: !p.published })}
                      className="grid size-8 cursor-pointer place-items-center rounded-lg bg-pane/90 backdrop-blur transition hover:bg-pane">
                      {p.published ? <Eye className="size-4 text-zinc-800" /> : <EyeOff className="size-4 text-amber-600" />}
                    </button>
                  </div>
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <h3 className="font-semibold text-zinc-900">{p.title}</h3>
                  {p.summary && <p className="mt-1 line-clamp-2 text-sm text-zinc-500">{p.summary}</p>}
                  {p.tech_stack.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {p.tech_stack.slice(0, 5).map((t) => <span key={t} className="rounded-md bg-brand-50 px-2 py-0.5 font-mono text-[10px] text-zinc-500">{t}</span>)}
                      {p.tech_stack.length > 5 && <span className="px-1 text-[10px] text-zinc-500">+{p.tech_stack.length - 5}</span>}
                    </div>
                  )}
                  <div className="mt-auto flex items-center justify-between pt-5">
                    <div className="flex items-center gap-2 text-zinc-500">
                      {p.live_url && <a href={p.live_url} target="_blank" rel="noreferrer" className="hover:text-brand-700" title="Live"><Link2 className="size-4" /></a>}
                      {p.repo_url && <a href={p.repo_url} target="_blank" rel="noreferrer" className="hover:text-brand-700" title="Repo"><Github className="size-4" /></a>}
                      {p.start_date && <span className="text-[11px]">{formatMonth(p.start_date)}</span>}
                    </div>
                    <div className="flex gap-1 opacity-70 transition group-hover:opacity-100">
                      <Button variant="ghost" size="icon" onClick={() => { setEditing(p); setFormOpen(true); }} aria-label="Edit"><Pencil className="size-4" /></Button>
                      <Button variant="ghost" size="icon" onClick={() => setDeleting(p)} aria-label="Delete" className="hover:!text-rose-500"><Trash2 className="size-4" /></Button>
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </>
      )}
      {!loading && items.length > 0 && visible.length === 0 && <p className="py-16 text-center text-sm text-zinc-500">No projects match your filters.</p>}

      <ProjectForm open={formOpen} initial={editing} onClose={() => setFormOpen(false)} onSave={save} categories={categories} techs={techs} />
      <ConfirmDialog open={!!deleting} onClose={() => setDeleting(null)} title="Delete project?"
        text={<>“<b className="text-zinc-800">{deleting?.title}</b>” will be permanently removed from your portfolio.</>}
        onConfirm={() => remove(deleting.id)} />
    </>
  );
}
