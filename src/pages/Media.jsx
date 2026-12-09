import { useEffect, useRef, useState } from 'react';
import { Check, Copy, FileText, Images, Loader2, Trash2, UploadCloud } from 'lucide-react';
import { toast } from 'sonner';
import { api, formatBytes } from '../lib/api';
import { Button, Card, ConfirmDialog, EmptyState, ErrorState, PageHeader, Skeletons, cn } from '../components/ui';

export default function Media() {
  const [items, setItems] = useState(null);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const [drag, setDrag] = useState(false);
  const [copied, setCopied] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const ref = useRef(null);

  const load = () => { setError(null); api.listMedia().then(setItems).catch((e) => setError(e.message)); };
  useEffect(load, []);

  const upload = async (files) => {
    if (!files?.length) return;
    setBusy(true);
    for (const f of files) {
      try {
        const r = await api.upload(f);
        setItems((prev) => [r, ...(prev || [])]);
      } catch (e) {
        toast.error(`${f.name}: ${e.message}`);
      }
    }
    setBusy(false);
    toast.success('Upload complete');
  };

  const copy = async (url, id) => {
    await navigator.clipboard.writeText(url);
    setCopied(id);
    setTimeout(() => setCopied(null), 1500);
  };

  return (
    <>
      <PageHeader icon={Images} title="Media Library" subtitle="Every image and file you've uploaded. Copy links or clean up unused files."
        actions={<Button onClick={() => ref.current?.click()} loading={busy}><UploadCloud className="size-4" />Upload files</Button>} />
      <input ref={ref} type="file" multiple accept="image/*,application/pdf" hidden onChange={(e) => { upload([...e.target.files]); e.target.value = ''; }} />

      <div
        onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => { e.preventDefault(); setDrag(false); upload([...e.dataTransfer.files]); }}
        className={cn('mb-6 rounded-2xl border-2 border-dashed px-6 py-8 text-center transition', drag ? 'border-brand-400 bg-brand-500/10' : 'border-brand-300/60 bg-pane/40 backdrop-blur-md')}
      >
        {busy ? <Loader2 className="mx-auto size-6 animate-spin text-brand-600" /> : <UploadCloud className="mx-auto size-6 text-zinc-500" />}
        <p className="mt-2 text-sm text-zinc-500">Drop images or PDFs here</p>
        <p className="text-xs text-zinc-400">Large photos are auto-resized & converted to WebP before upload</p>
      </div>

      {error && <ErrorState message={error} onRetry={load} />}
      {!items && !error && <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4"><Skeletons count={8} className="aspect-square" /></div>}
      {items?.length === 0 && <EmptyState icon={Images} title="No uploads yet" text="Files you upload for your profile, projects or companies will appear here." />}

      {items?.length > 0 && (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {items.map((m) => (
            <Card key={m.id} className="group overflow-hidden animate-fade-up">
              <div className="relative aspect-square bg-zinc-50">
                {m.mime.startsWith('image/')
                  ? <img src={m.url} alt="" loading="lazy" className="size-full object-cover" />
                  : <a href={m.url} target="_blank" rel="noreferrer" className="grid size-full place-items-center"><FileText className="size-10 text-rose-500" /></a>}
                <div className="absolute inset-x-0 bottom-0 flex justify-end gap-1.5 bg-gradient-to-t from-[#1a1033]/80 to-transparent p-2 opacity-0 transition group-hover:opacity-100">
                  <button onClick={() => copy(m.url, m.id)} className="grid size-8 cursor-pointer place-items-center rounded-lg bg-pane text-brand-700 shadow hover:bg-brand-50" title="Copy URL">
                    {copied === m.id ? <Check className="size-4 text-brand-700" /> : <Copy className="size-4" />}
                  </button>
                  <button onClick={() => setDeleting(m)} className="grid size-8 cursor-pointer place-items-center rounded-lg bg-rose-500/70 text-zinc-900 backdrop-blur hover:bg-rose-500" title="Delete">
                    <Trash2 className="size-4" />
                  </button>
                </div>
              </div>
              <div className="px-3 py-2">
                <p className="truncate text-xs text-zinc-700">{m.filename || m.id}</p>
                <p className="text-[10px] text-zinc-500">{formatBytes(m.size)} · {new Date(m.created_at).toLocaleDateString()}</p>
              </div>
            </Card>
          ))}
        </div>
      )}

      <ConfirmDialog open={!!deleting} onClose={() => setDeleting(null)} title="Delete file?"
        text="If this file is still used by your profile, a project or an experience entry, it will show as broken there."
        onConfirm={async () => {
          try {
            await api.deleteMedia(deleting.id);
            setItems((prev) => prev.filter((x) => x.id !== deleting.id));
            toast.success('File deleted');
          } catch (e) { toast.error(e.message); }
        }} />
    </>
  );
}
