import { useState } from 'react';
import { Check, Copy, Lock, Play, Plug, Unlock } from 'lucide-react';
import { api, API_URL } from '../lib/api';
import { Badge, Button, Card, PageHeader } from '../components/ui';

const ENDPOINTS = [
  ['GET', '/api/portfolio', 'Everything in one call: profile, published projects, skills, experiences', false],
  ['GET', '/api/profile', 'Profile only', false],
  ['GET', '/api/projects', 'Published projects (ordered)', false],
  ['GET', '/api/skills', 'Skills (ordered)', false],
  ['GET', '/api/experiences', 'Experience timeline', false],
  ['GET', '/media/:id', 'Uploaded image / file', false],
  ['POST', '/api/auth/login', 'Get an admin token', false],
  ['PUT', '/api/admin/profile', 'Update profile', true],
  ['POST · PUT · DELETE', '/api/admin/{projects|skills|experiences}[/:id]', 'Create / update / delete', true],
  ['PUT', '/api/admin/{entity}/reorder', 'Body { ids: [...] } — sets display order', true],
  ['POST', '/api/admin/media', 'Raw file body upload → { url }', true],
];

const SNIPPET = `// In your portfolio (React)
import { useEffect, useState } from 'react';

const API = '${API_URL}';

export function usePortfolio() {
  const [data, setData] = useState(null);
  useEffect(() => {
    fetch(\`\${API}/api/portfolio\`)
      .then((r) => r.json())
      .then(setData)
      .catch(console.error);
  }, []);
  return data; // { profile, projects, skills, experiences }
}`;

function CopyBtn({ text }) {
  const [ok, setOk] = useState(false);
  return (
    <Button variant="secondary" size="sm" onClick={async () => { await navigator.clipboard.writeText(text); setOk(true); setTimeout(() => setOk(false), 1500); }}>
      {ok ? <Check className="size-3.5 text-emerald-400" /> : <Copy className="size-3.5" />}{ok ? 'Copied' : 'Copy'}
    </Button>
  );
}

export default function Integration() {
  const [preview, setPreview] = useState(null);
  const [busy, setBusy] = useState(false);

  const run = async () => {
    setBusy(true);
    try { setPreview(JSON.stringify(await api.portfolio(), null, 2)); }
    catch (e) { setPreview(`// Error: ${e.message}`); }
    finally { setBusy(false); }
  };

  return (
    <>
      <PageHeader icon={Plug} title="API & Integration" subtitle="Use these public endpoints in your portfolio site to show what you manage here." />

      <div className="space-y-6">
        <Card className="overflow-hidden">
          <div className="flex items-center justify-between border-b border-white/70 px-5 py-4">
            <div>
              <h3 className="font-semibold text-zinc-900">Endpoints</h3>
              <p className="font-mono text-xs text-zinc-500">{API_URL}</p>
            </div>
          </div>
          <div className="divide-y divide-zinc-100">
            {ENDPOINTS.map(([m, path, desc, auth]) => (
              <div key={m + path} className="flex flex-col gap-2 px-5 py-3 sm:flex-row sm:items-center">
                <Badge color={m === 'GET' ? 'green' : 'brand'} className="w-fit font-mono">{m}</Badge>
                <code className="flex-1 font-mono text-xs text-zinc-800">{path}</code>
                <span className="text-xs text-zinc-500 sm:w-80">{desc}</span>
                <span title={auth ? 'Requires admin token' : 'Public'}>{auth ? <Lock className="size-3.5 text-amber-400" /> : <Unlock className="size-3.5 text-zinc-400" />}</span>
              </div>
            ))}
          </div>
        </Card>

        <div className="grid gap-6 lg:grid-cols-2">
          <Card className="p-5">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="font-semibold text-zinc-900">Use it in your portfolio</h3>
              <CopyBtn text={SNIPPET} />
            </div>
            <pre className="overflow-x-auto rounded-xl bg-[#1a1033] p-4 font-mono text-[12px] leading-relaxed text-[#e9e5ff] shadow-inner ring-1 ring-white/5">{SNIPPET}</pre>
          </Card>
          <Card className="flex flex-col p-5">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="font-semibold text-zinc-900">Live response preview</h3>
              <Button size="sm" onClick={run} loading={busy}><Play className="size-3.5" />Run GET /api/portfolio</Button>
            </div>
            <pre className="max-h-[420px] flex-1 overflow-auto rounded-xl bg-[#1a1033] p-4 font-mono text-[11px] leading-relaxed text-accent-300 shadow-inner ring-1 ring-white/5">
              {preview || '// Click “Run” to see exactly what your portfolio receives'}
            </pre>
          </Card>
        </div>
      </div>
    </>
  );
}
