import { useRef, useState, type FormEvent } from 'react';
import { Info, Lock, ScanSearch, ShieldCheck } from 'lucide-react';
import { createProject, DATA_MODE, SUPPORTED_HOSTS, validateRepositoryUrl } from '../lib/api';
import { navigate } from '../lib/router';
import {
  Button, Card, Checkbox, ConfirmDialog, Field, Input, PageHeading, useToast,
} from '../components/ui';
import { ScanProcessingOverlay, type ProcessingPhase } from '../components/ScanExperience';

export function NewScan() {
  const toast = useToast();
  const [repoUrl, setRepoUrl] = useState('');
  const [authorized, setAuthorized] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [processing, setProcessing] = useState<ProcessingPhase | null>(null);
  const [processingError, setProcessingError] = useState<string | null>(null);
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const submitting = useRef(false);

  const urlCheck = repoUrl.trim() ? validateRepositoryUrl(repoUrl) : null;
  const canCreateScan = DATA_MODE === 'api';
  let projectName = '';
  try { projectName = new URL(repoUrl).pathname.split('/').filter(Boolean)[1] ?? ''; } catch { /* incomplete URL */ }

  const validate = (): boolean => {
    const e: Record<string, string> = {};
    const check = validateRepositoryUrl(repoUrl);
    if (!check.valid) e.url = check.error ?? 'Invalid repository URL.';
    if (!authorized) e.auth = 'Authorization confirmation is required before scanning.';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = (ev: FormEvent) => {
    ev.preventDefault();
    if (busy || submitting.current) return;
    if (validate()) setConfirmOpen(true);
  };

  const confirm = async () => {
    if (submitting.current) return;
    submitting.current = true;
    setBusy(true);
    setErrors({});
    setProcessingError(null);
    setStartedAt(Date.now());
    setConfirmOpen(false);
    setProcessing('processing');
    try {
      const result = await createProject({
        repository_url: repoUrl.trim(),
      });
      toast('success', 'Scan completed. Results are ready.');
      setProcessing(null);
      navigate(`/scan/${result.data.scan_project_id}/progress`);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Could not submit the scan.';
      setErrors({ form: message });
      setProcessingError(message);
      setProcessing('failed');
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  };

  return (
    <div className="min-w-0 mx-auto max-w-3xl">
      <PageHeading title="New Scan"
        subtitle="Submit a public GitHub repository URL. Scanning runs synchronously, so the request returns when results are ready." />

      <Card className="min-w-0 overflow-hidden p-4 min-[420px]:p-6 sm:p-8">
        <form onSubmit={submit} noValidate className="space-y-5">
          <Field label="Project name" htmlFor="scan-name"
            hint="The backend uses the GitHub repository name; custom project names aren't supported.">
            <Input id="scan-name" value={projectName} disabled
              placeholder="Derived from repository URL" className="min-h-11 w-full min-w-0" />
          </Field>
          <Field label="Git repository URL" htmlFor="scan-url" error={errors.url}
            hint={!errors.url && urlCheck?.valid ? 'URL format looks valid. The backend checks that the public repository is available.' : undefined}>
            <div className="relative">
              <Input id="scan-url" value={repoUrl} invalid={!!errors.url} inputMode="url"
                placeholder="https://github.com/owner/repository"
                onChange={(e) => setRepoUrl(e.target.value)} className="min-h-11 w-full min-w-0 font-mono text-[13px]" />
            </div>
          </Field>
          <Field label="Branch" htmlFor="scan-branch"
            hint="The backend always scans the repository default branch. Branch selection isn't available.">
            <Input id="scan-branch" value="" disabled placeholder="Repository default branch"
              className="min-h-11 w-full min-w-0" />
          </Field>

          <div className="min-w-0 space-y-3 rounded-xl border border-[#1E2C44] bg-[#0D1423] p-4 text-sm leading-relaxed break-words text-[#94A3B8]">
            <p className="flex min-w-0 gap-2.5"><Info size={16} className="mt-0.5 shrink-0 text-[#22D3EE]" aria-hidden />
              <span className="min-w-0 flex-1">Supported host: <strong className="text-[#E2E8F0]">{SUPPORTED_HOSTS.join(', ')}</strong> over HTTPS.
              Public repositories only; the backend selects the repository's default branch.</span></p>
            <p className="flex min-w-0 gap-2.5"><Lock size={16} className="mt-0.5 shrink-0 text-[#22D3EE]" aria-hidden />
              <span className="min-w-0 flex-1">Private repositories are not supported by the current backend.
              <strong className="text-[#E2E8F0]"> Never paste a personal access token</strong> into the URL field — URLs with embedded credentials are rejected.</span></p>
            <p className="flex min-w-0 gap-2.5"><ShieldCheck size={16} className="mt-0.5 shrink-0 text-[#22D3EE]" aria-hidden />
              <span className="min-w-0 flex-1">Repository content is treated as untrusted: the scanner downloads source files but does not execute repository scripts.</span></p>
          </div>

          <div>
            <Checkbox checked={authorized} onChange={setAuthorized} invalid={!!errors.auth}>
              I own this repository or have explicit permission to scan it.
            </Checkbox>
            {errors.auth && <p role="alert" className="mt-1.5 text-[13px] text-red-400">{errors.auth}</p>}
          </div>

          {errors.form && (
            <p role="alert" className="rounded-[10px] border border-red-500/45 bg-red-500/10 px-3.5 py-2.5 text-sm text-red-200">{errors.form}</p>
          )}
          {!canCreateScan && (
            <p role="status" className="rounded-[10px] border border-[#2B3D5C] bg-[#0D1423] px-3.5 py-2.5 text-sm text-[#94A3B8]">
              Sample preview is read-only. Set <code>VITE_DATA_MODE=api</code> to submit a live scan.
            </p>
          )}
          <Button type="submit" disabled={busy || !canCreateScan} className="min-h-12 w-full py-3 text-[15px]">
            <ScanSearch size={17} aria-hidden /> {busy ? 'Scanning repository…' : 'Review &amp; Start Scan'}
          </Button>
        </form>
      </Card>

      <ConfirmDialog open={confirmOpen} busy={busy} confirmLabel="Start Scan"
        title="Confirm scan submission" onClose={() => { if (!busy) setConfirmOpen(false); }} onConfirm={() => void confirm()}
        body={(
          <div className="space-y-3">
            <p>ShieldX will scan this repository:</p>
            <dl className="space-y-2 rounded-xl border border-[#1E2C44] bg-[#0D1423] p-4">
              <div><dt className="sx-meta">Repository</dt><dd className="font-mono text-[13px] break-all text-[#F1F5F9]">{repoUrl.trim()}</dd></div>
            </dl>
            <p className="text-[13px] text-[#94A3B8]">
              You confirmed you own this repository or have explicit permission to scan it. The scan runs synchronously; no live pipeline progress is available.
            </p>
          </div>
        )} busyLabel="Scanning…" />

      <ScanProcessingOverlay
        open={processing !== null}
        phase={processing ?? 'processing'}
        repositoryUrl={repoUrl.trim()}
        projectName={projectName}
        startedAt={startedAt}
        error={processingError}
        onDismissFailure={() => { setProcessing(null); setProcessingError(null); }}
      />
    </div>
  );
}
