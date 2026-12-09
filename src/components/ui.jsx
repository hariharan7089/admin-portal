import { useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AlertTriangle, ImagePlus, Loader2, Trash2, UploadCloud, X } from 'lucide-react';
import { toast } from 'sonner';
import { api } from '../lib/api';

export const cn = (...c) => c.filter(Boolean).join(' ');

/* ---------------- Buttons ---------------- */
const variants = {
  // tinted liquid-glass button (iOS "prominent" style)
  primary:
    'lg-rim bg-gradient-to-b from-[#a48bff]/95 via-brand-500/95 to-brand-600/95 text-white backdrop-blur-xl shadow-[inset_0_1px_1px_rgb(255_255_255/0.75),inset_0_-2px_6px_rgb(26_16_51/0.25),0_10px_24px_-10px_rgb(124_92_255/0.85)] hover:brightness-110',
  // clear liquid-glass button
  secondary: 'glass-clear text-zinc-800 hover:text-brand-700 hover:brightness-105',
  ghost: 'text-zinc-500 hover:text-brand-700 hover:bg-pane/55 hover:backdrop-blur-md',
  danger: 'glass-clear !text-rose-600 hover:!bg-rose-50/70',
  light: 'glass-tint text-white hover:bg-white/20',
  white: 'lg-rim bg-white/85 backdrop-blur-xl text-[#4b27af] shadow-[inset_0_1px_1px_rgb(255_255_255),0_10px_24px_-12px_rgb(0_0_0/0.45)] hover:bg-white dark:bg-white/90',
};
const sizes = { sm: 'h-8 px-3.5 text-xs gap-1.5', md: 'h-10 px-5 text-sm gap-2', icon: 'size-9 justify-center' };

export function Button({ variant = 'primary', size = 'md', loading, className, children, disabled, ...props }) {
  return (
    <button
      disabled={disabled || loading}
      className={cn(
        'lg-press inline-flex items-center rounded-full font-semibold transition-all duration-200 disabled:opacity-50 disabled:pointer-events-none cursor-pointer whitespace-nowrap',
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
    <div className={cn('glass rounded-[26px]', className)} {...props}>
      {children}
    </div>
  );
}

export function PageHeader({ title, subtitle, icon: Icon, actions }) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between animate-fade-up">
      <div className="flex items-center gap-4">
        {Icon && (
          <div className="lg-rim grid size-12 place-items-center rounded-[16px] bg-gradient-to-b from-[#a48bff] to-brand-600 shadow-[inset_0_1px_1px_rgb(255_255_255/0.7),0_10px_24px_-10px_rgb(124_92_255/0.85)]">
            <Icon className="size-6 text-white" />
          </div>
        )}
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-zinc-900 sm:text-3xl">{title}</h1>
          {subtitle && <p className="mt-1 text-sm text-zinc-500">{subtitle}</p>}
        </div>
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function EmptyState({ icon: Icon, title, text, action }) {
  return (
    <Card className="grid-bg flex flex-col items-center justify-center px-6 py-16 text-center animate-fade-up">
      <div className="mb-4 grid size-16 place-items-center rounded-2xl bg-pane/70 ring-8 ring-pane/40 backdrop-blur">
        <Icon className="size-7 text-brand-600" />
      </div>
      <h3 className="text-lg font-bold text-zinc-900">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-zinc-500">{text}</p>
      {action && <div className="mt-6">{action}</div>}
    </Card>
  );
}

export function ErrorState({ message, onRetry }) {
  return (
    <Card className="flex flex-col items-center gap-3 border-rose-200 px-6 py-12 text-center">
      <div className="grid size-12 place-items-center rounded-2xl bg-rose-50"><AlertTriangle className="size-6 text-rose-500" /></div>
      <p className="max-w-md text-sm text-zinc-600">{message}</p>
      {onRetry && <Button variant="secondary" size="sm" onClick={onRetry}>Try again</Button>}
    </Card>
  );
}

export function Badge({ color = 'zinc', children, className }) {
  const colors = {
    zinc: 'bg-zinc-100 text-zinc-600 ring-zinc-200',
    brand: 'bg-brand-50 text-brand-700 ring-brand-200',
    green: 'bg-brand-50 text-brand-700 ring-brand-200',
    amber: 'bg-amber-50 text-amber-700 ring-amber-200',
    aqua: 'bg-accent-50 text-accent-700 ring-accent-200',
  };
  return (
    <span className={cn('inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1', colors[color], className)}>
      {children}
    </span>
  );
}

/* ---------------- Form controls ---------------- */
const inputCls =
  'w-full rounded-[14px] bg-white/90 dark:bg-pane/50 backdrop-blur-xl border border-zinc-300/80 dark:border-white/10 px-3.5 py-2.5 text-sm text-zinc-900 placeholder:text-zinc-400 outline-none transition shadow-[inset_0_1px_3px_rgb(36_19_79/0.08),0_1px_0_rgb(255_255_255/0.8)] dark:shadow-[inset_0_1px_3px_rgb(0_0_0/0.4),0_1px_0_rgb(255_255_255/0.05)] hover:border-brand-300 dark:hover:bg-pane/80 focus:bg-white dark:focus:bg-pane/90 focus:border-brand-400 focus:ring-4 focus:ring-brand-500/15 disabled:bg-pane/40 disabled:text-zinc-400';

export function Field({ label, hint, children, className, counter }) {
  return (
    <label className={cn('block', className)}>
      {label && (
        <span className="mb-1.5 flex items-center justify-between text-xs font-semibold text-zinc-600">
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
      <Icon className="pointer-events-none absolute left-3.5 top-1/2 z-10 size-4 -translate-y-1/2 text-zinc-400" />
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
    <div className="glass-clear flex items-center justify-between gap-4 rounded-[20px] px-4 py-3">
      <label htmlFor={id} className="cursor-pointer">
        <span className="block text-sm font-semibold text-zinc-800">{label}</span>
        {description && <span className="block text-xs text-zinc-500">{description}</span>}
      </label>
      {/* iOS switch: 51×31 track, 27px knob, iOS green */}
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={cn(
          'group relative h-[31px] w-[51px] shrink-0 cursor-pointer rounded-full transition-colors duration-300',
          checked ? 'bg-gradient-to-r from-brand-500 to-accent-500' : 'bg-zinc-400/35 shadow-[inset_0_0_0_1px_rgb(0_0_0/0.04)]',
        )}
      >
        <span
          className={cn(
            'absolute left-[2px] top-[2px] h-[27px] w-[27px] rounded-full bg-white shadow-[0_3px_8px_rgb(0_0_0/0.15),0_3px_1px_rgb(0_0_0/0.06)] transition-all duration-300 ease-[cubic-bezier(.3,1.4,.5,1)] group-active:w-[33px]',
            checked && 'translate-x-[20px] group-active:translate-x-[14px]',
          )}
        />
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
    <div className={cn(inputCls, 'flex min-h-11 flex-wrap items-center gap-1.5 px-2 py-1.5 focus-within:border-brand-500 focus-within:ring-4 focus-within:ring-brand-500/15')}>
      {value.map((tag) => (
        <span key={tag} className="inline-flex items-center gap-1 rounded-lg bg-brand-100/70 px-2 py-1 text-xs font-medium text-brand-800 ring-1 ring-brand-200/80 backdrop-blur">
          {tag}
          <button type="button" className="cursor-pointer text-brand-500 hover:text-rose-500" onClick={() => onChange(value.filter((v) => v !== tag))}>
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
        className="min-w-28 flex-1 bg-transparent px-1.5 py-1 text-sm text-zinc-900 outline-none placeholder:text-zinc-400"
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
        value ? 'border-transparent' : '',
        drag ? 'border-brand-500 bg-brand-50 scale-[1.01]' : !value && 'border-brand-300 bg-pane/60 backdrop-blur-md hover:border-brand-400 hover:bg-pane/60',
      )}
    >
      <input ref={inputRef} type="file" accept={accept} hidden onChange={(e) => { handle(e.target.files?.[0]); e.target.value = ''; }} />
      {value ? (
        <>
          <img src={value} alt="" className={cn("absolute inset-0 size-full object-cover", round && "object-top")} />
          <div className="absolute inset-0 flex flex-wrap items-center justify-center gap-2 bg-[#1a1033]/55 opacity-0 backdrop-blur-[2px] transition group-hover:opacity-100">
            <span className="flex items-center gap-1.5 rounded-lg bg-pane px-3 py-1.5 text-xs font-semibold text-brand-800 shadow">
              <ImagePlus className="size-3.5" /> Replace
            </span>
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); onChange(''); }}
              className="flex cursor-pointer items-center gap-1.5 rounded-lg bg-rose-500 px-3 py-1.5 text-xs font-semibold text-white shadow hover:bg-rose-600"
            >
              <Trash2 className="size-3.5" /> Remove
            </button>
          </div>
        </>
      ) : (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 p-4 text-center">
          <div className="grid size-11 place-items-center rounded-xl bg-pane shadow-sm ring-1 ring-brand-100 transition group-hover:-translate-y-0.5">
            <UploadCloud className="size-5 text-brand-600" />
          </div>
          <span className="text-xs font-semibold text-brand-800">{label}</span>
          {!round && <span className="text-[11px] text-zinc-500">Drag & drop or click · PNG, JPG, WEBP, SVG</span>}
        </div>
      )}
      {busy && (
        <div className="absolute inset-0 grid place-items-center bg-pane/60 backdrop-blur-md">
          <Loader2 className="size-6 animate-spin text-brand-600" />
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
      <div className="absolute inset-0 bg-[#1a1033]/15 backdrop-blur-[6px] animate-fade-up dark:bg-black/45" onClick={onClose} />
      {/* iOS-style sheet: bottom sheet on phones, floating card on desktop */}
      <div className={cn('glass-strong flex max-h-[92vh] w-full flex-col overflow-hidden rounded-t-[34px] animate-pop sm:rounded-[34px]', wide ? 'max-w-3xl' : 'max-w-lg')}>
        <div className="mx-auto mt-2.5 h-[5px] w-10 shrink-0 rounded-full bg-zinc-500/30 sm:hidden" />
        <div className="relative flex items-center justify-between gap-4 px-6 pb-3 pt-4 sm:pt-5">
          <div>
            <h2 className="text-[19px] font-bold tracking-tight text-zinc-900">{title}</h2>
            {subtitle && <p className="mt-0.5 text-xs text-zinc-500">{subtitle}</p>}
          </div>
          <button onClick={onClose} aria-label="Close" className="glass-clear lg-press grid size-9 shrink-0 cursor-pointer place-items-center rounded-full text-zinc-600 hover:text-zinc-900">
            <X className="size-4" />
          </button>
        </div>
        <div className="relative flex-1 overflow-y-auto px-6 py-4">{children}</div>
        {footer && <div className="relative flex justify-end gap-2 px-6 pb-5 pt-3">{footer}</div>}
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
        <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-rose-50"><AlertTriangle className="size-5 text-rose-500" /></div>
        <p className="text-sm leading-relaxed text-zinc-600">{text}</p>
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
