import { useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AlertTriangle, ImagePlus, Loader2, Trash2, UploadCloud, X } from 'lucide-react';
import { toast } from 'sonner';
import { api } from '../lib/api';

export const cn = (...c) => c.filter(Boolean).join(' ');

/* ---------------- Buttons ---------------- */
const variants = {
  primary:
    'bg-gradient-to-r from-brand-600 to-brand-500 text-white shadow-lg shadow-brand-600/25 hover:shadow-brand-500/40 hover:brightness-110',
  secondary: 'bg-white/[0.06] text-zinc-200 border border-white/[0.08] hover:bg-white/[0.1]',
  ghost: 'text-zinc-400 hover:text-white hover:bg-white/[0.06]',
  danger: 'bg-rose-500/10 text-rose-300 border border-rose-500/20 hover:bg-rose-500/20',
};
const sizes = { sm: 'h-8 px-3 text-xs gap-1.5', md: 'h-10 px-4 text-sm gap-2', icon: 'h-9 w-9 justify-center' };

export function Button({ variant = 'primary', size = 'md', loading, className, children, disabled, ...props }) {
  return (
    <button
      disabled={disabled || loading}
      className={cn(
        'inline-flex items-center rounded-xl font-medium transition-all duration-200 active:scale-[.97] disabled:opacity-50 disabled:pointer-events-none cursor-pointer whitespace-nowrap',
        variants[variant], sizes[size], className,
      )}
      {...props}
    >
      {loading && <Loader2 className="size-4 animate-spin" />}
      {children}
    </button>
  );
}

/* ---------------- Layout bits ---------------- */
export function Card({ className, children, ...props }) {
  return (
    <div className={cn('glass rounded-2xl', className)} {...props}>
      {children}
    </div>
  );
}

export function PageHeader({ title, subtitle, icon: Icon, actions }) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between animate-fade-up">
      <div className="flex items-center gap-4">
        {Icon && (
          <div className="grid size-12 place-items-center rounded-2xl bg-gradient-to-br from-brand-500/20 to-aqua-400/10 ring-1 ring-white/10">
            <Icon className="size-6 text-brand-400" />
          </div>
        )}
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">{title}</h1>
          {subtitle && <p className="mt-1 text-sm text-zinc-400">{subtitle}</p>}
        </div>
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function EmptyState({ icon: Icon, title, text, action }) {
  return (
    <Card className="grid-bg flex flex-col items-center justify-center px-6 py-16 text-center animate-fade-up">
      <div className="mb-4 grid size-14 place-items-center rounded-2xl bg-brand-500/10 ring-1 ring-brand-500/20">
        <Icon className="size-7 text-brand-400" />
      </div>
      <h3 className="text-lg font-semibold text-white">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-zinc-400">{text}</p>
      {action && <div className="mt-6">{action}</div>}
    </Card>
  );
}

export function ErrorState({ message, onRetry }) {
  return (
    <Card className="flex flex-col items-center gap-3 border-rose-500/20 px-6 py-12 text-center">
      <AlertTriangle className="size-8 text-rose-400" />
      <p className="max-w-md text-sm text-zinc-300">{message}</p>
      {onRetry && <Button variant="secondary" size="sm" onClick={onRetry}>Try again</Button>}
    </Card>
  );
}

export function Badge({ color = 'zinc', children, className }) {
  const colors = {
    zinc: 'bg-white/[0.06] text-zinc-300 ring-white/10',
    brand: 'bg-brand-500/15 text-brand-300 ring-brand-500/25',
    green: 'bg-emerald-500/15 text-emerald-300 ring-emerald-500/25',
    amber: 'bg-amber-500/15 text-amber-300 ring-amber-500/25',
    aqua: 'bg-cyan-500/15 text-cyan-300 ring-cyan-500/25',
  };
  return (
    <span className={cn('inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-medium ring-1', colors[color], className)}>
      {children}
    </span>
  );
}

/* ---------------- Form controls ---------------- */
const inputCls =
  'w-full rounded-xl bg-ink-950/60 border border-white/[0.08] px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 outline-none transition focus:border-brand-500/60 focus:ring-4 focus:ring-brand-500/10';

export function Field({ label, hint, children, className, counter }) {
  return (
    <label className={cn('block', className)}>
      {label && (
        <span className="mb-1.5 flex items-center justify-between text-xs font-medium text-zinc-400">
          {label}
          {counter}
        </span>
      )}
      {children}
      {hint && <span className="mt-1.5 block text-[11px] text-zinc-500">{hint}</span>}
    </label>
  );
}

export function Input({ className, icon: Icon, ...props }) {
  if (!Icon) return <input className={cn(inputCls, className)} {...props} />;
  return (
    <div className="relative">
      <Icon className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-zinc-500" />
      <input className={cn(inputCls, 'pl-10', className)} {...props} />
    </div>
  );
}

export function Textarea({ className, ...props }) {
  return <textarea className={cn(inputCls, 'min-h-28 resize-y leading-relaxed', className)} {...props} />;
}

export function Select({ className, children, ...props }) {
  return (
    <select className={cn(inputCls, 'appearance-none cursor-pointer', className)} {...props}>
      {children}
    </select>
  );
}

export function Toggle({ checked, onChange, label, description }) {
  const id = useId();
  return (
    <div className="flex items-center justify-between gap-4 rounded-xl border border-white/[0.06] bg-ink-950/40 px-4 py-3">
      <label htmlFor={id} className="cursor-pointer">
        <span className="block text-sm font-medium text-zinc-200">{label}</span>
        {description && <span className="block text-xs text-zinc-500">{description}</span>}
      </label>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={cn(
          'relative h-6 w-11 shrink-0 cursor-pointer rounded-full transition-colors',
          checked ? 'bg-gradient-to-r from-brand-600 to-aqua-400' : 'bg-white/10',
        )}
      >
        <span className={cn('absolute top-0.5 size-5 rounded-full bg-white shadow transition-all', checked ? 'left-[22px]' : 'left-0.5')} />
      </button>
    </div>
  );
}

/** Chips input: Enter / comma adds, Backspace removes the last chip. */
export function TagInput({ value = [], onChange, placeholder = 'Type and press Enter', suggestions = [] }) {
  const [text, setText] = useState('');
  const add = (raw) => {
    const parts = raw.split(',').map((s) => s.trim()).filter(Boolean);
    const next = [...value];
    for (const p of parts) if (!next.some((v) => v.toLowerCase() === p.toLowerCase())) next.push(p);
    onChange(next);
    setText('');
  };
  const listId = useId();
  return (
    <div className={cn(inputCls, 'flex min-h-11 flex-wrap items-center gap-1.5 px-2 py-1.5')}>
      {value.map((tag) => (
        <span key={tag} className="inline-flex items-center gap-1 rounded-lg bg-brand-500/15 px-2 py-1 text-xs text-brand-200 ring-1 ring-brand-500/20">
          {tag}
          <button type="button" className="cursor-pointer text-brand-300 hover:text-white" onClick={() => onChange(value.filter((v) => v !== tag))}>
            <X className="size-3" />
          </button>
        </span>
      ))}
      <input
        list={suggestions.length ? listId : undefined}
        value={text}
        onChange={(e) => (e.target.value.endsWith(',') ? add(e.target.value) : setText(e.target.value))}
        onKeyDown={(e) => {
          if (e.key === 'Enter') { e.preventDefault(); if (text.trim()) add(text); }
          if (e.key === 'Backspace' && !text && value.length) onChange(value.slice(0, -1));
        }}
        onBlur={() => text.trim() && add(text)}
        placeholder={value.length ? '' : placeholder}
        className="min-w-28 flex-1 bg-transparent px-1.5 py-1 text-sm outline-none placeholder:text-zinc-600"
      />
      {suggestions.length > 0 && (
        <datalist id={listId}>{suggestions.map((s) => <option key={s} value={s} />)}</datalist>
      )}
    </div>
  );
}

/** Drag & drop / click uploader that stores the file via the API and returns its URL. */
export function ImageUpload({ value, onChange, aspect = 'aspect-video', round = false, label = 'Upload image', accept = 'image/*', maxSize }) {
  const inputRef = useRef(null);
  const [busy, setBusy] = useState(false);
  const [drag, setDrag] = useState(false);

  const handle = async (file) => {
    if (!file) return;
    if (file.size > 8 * 1024 * 1024) return toast.error('File is larger than 8 MB');
    setBusy(true);
    try {
      const res = await api.upload(file, maxSize ? { maxSize } : undefined);
      onChange(res.url);
      toast.success('Uploaded');
    } catch (e) {
      toast.error(e.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
      onDragLeave={() => setDrag(false)}
      onDrop={(e) => { e.preventDefault(); setDrag(false); handle(e.dataTransfer.files?.[0]); }}
      onClick={() => !busy && inputRef.current?.click()}
      className={cn(
        'group relative cursor-pointer overflow-hidden border-2 border-dashed transition-all',
        round ? 'rounded-full' : 'rounded-2xl',
        aspect,
        drag ? 'border-brand-400 bg-brand-500/10 scale-[1.01]' : 'border-white/10 bg-ink-950/50 hover:border-brand-500/50',
      )}
    >
      <input ref={inputRef} type="file" accept={accept} hidden onChange={(e) => { handle(e.target.files?.[0]); e.target.value = ''; }} />
      {value ? (
        <>
          <img src={value} alt="" className="absolute inset-0 size-full object-cover" />
          <div className="absolute inset-0 flex items-center justify-center gap-2 bg-black/60 opacity-0 backdrop-blur-sm transition group-hover:opacity-100">
            <span className="flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 text-xs font-medium text-white">
              <ImagePlus className="size-3.5" /> Replace
            </span>
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); onChange(''); }}
              className="flex cursor-pointer items-center gap-1.5 rounded-lg bg-rose-500/80 px-3 py-1.5 text-xs font-medium text-white hover:bg-rose-500"
            >
              <Trash2 className="size-3.5" /> Remove
            </button>
          </div>
        </>
      ) : (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 p-4 text-center">
          <UploadCloud className="size-7 text-zinc-500 transition group-hover:-translate-y-0.5 group-hover:text-brand-400" />
          <span className="text-xs font-medium text-zinc-400">{label}</span>
          {!round && <span className="text-[11px] text-zinc-600">Drag & drop or click · PNG, JPG, WEBP, SVG</span>}
        </div>
      )}
      {busy && (
        <div className="absolute inset-0 grid place-items-center bg-black/70 backdrop-blur-sm">
          <Loader2 className="size-6 animate-spin text-brand-400" />
        </div>
      )}
    </div>
  );
}

/* ---------------- Overlays ---------------- */
export function Modal({ open, onClose, title, subtitle, children, footer, wide }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  if (!open) return null;
  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm animate-fade-up" onClick={onClose} />
      <div className={cn('relative flex max-h-[92vh] w-full flex-col rounded-t-3xl border border-white/10 bg-ink-900 shadow-2xl shadow-black/60 animate-pop sm:rounded-3xl', wide ? 'max-w-3xl' : 'max-w-lg')}>
        <div className="flex items-start justify-between gap-4 border-b border-white/[0.06] px-6 py-5">
          <div>
            <h2 className="text-lg font-semibold text-white">{title}</h2>
            {subtitle && <p className="mt-0.5 text-xs text-zinc-500">{subtitle}</p>}
          </div>
          <Button variant="ghost" size="icon" onClick={onClose} aria-label="Close"><X className="size-4" /></Button>
        </div>
        <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>
        {footer && <div className="flex justify-end gap-2 border-t border-white/[0.06] px-6 py-4">{footer}</div>}
      </div>
    </div>,
    document.body,
  );
}

export function ConfirmDialog({ open, title = 'Are you sure?', text, confirmLabel = 'Delete', onConfirm, onClose }) {
  const [busy, setBusy] = useState(false);
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button
            variant="danger"
            loading={busy}
            onClick={async () => { setBusy(true); try { await onConfirm(); onClose(); } finally { setBusy(false); } }}
          >
            {confirmLabel}
          </Button>
        </>
      }
    >
      <div className="flex gap-3">
        <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-rose-500/10"><AlertTriangle className="size-5 text-rose-400" /></div>
        <p className="text-sm leading-relaxed text-zinc-400">{text}</p>
      </div>
    </Modal>
  );
}

/* ---------------- Drag-to-reorder helper ---------------- */
export function useDragSort(items, onReorder) {
  const [dragId, setDragId] = useState(null);
  const [overId, setOverId] = useState(null);
  const bind = (id) => ({
    draggable: true,
    onDragStart: (e) => { setDragId(id); e.dataTransfer.effectAllowed = 'move'; },
    onDragOver: (e) => { e.preventDefault(); if (overId !== id) setOverId(id); },
    onDragEnd: () => { setDragId(null); setOverId(null); },
    onDrop: (e) => {
      e.preventDefault();
      if (dragId != null && dragId !== id) {
        const list = [...items];
        const from = list.findIndex((x) => x.id === dragId);
        const to = list.findIndex((x) => x.id === id);
        const [moved] = list.splice(from, 1);
        list.splice(to, 0, moved);
        onReorder(list);
      }
      setDragId(null);
      setOverId(null);
    },
  });
  return { bind, dragId, overId };
}

export function Skeletons({ count = 3, className = 'h-24' }) {
  return Array.from({ length: count }, (_, i) => <div key={i} className={cn('skeleton', className)} />);
}
