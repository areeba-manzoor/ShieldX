import { useState, type FormEvent } from 'react';
import { GitBranch, Info, Lock, ScanSearch, ShieldCheck } from 'lucide-react';
import { createProject, SUPPORTED_HOSTS, validateRepositoryUrl } from '../lib/api';
import { validateBranchName } from '../lib/logic';
import { navigate } from '../lib/router';
import {
  Button, Card, Checkbox, ConfirmDialog, Field, Input, PageHeading, useToast,
} from '../components/ui';

export function NewScan() {
  const toast = useToast();
  const [projectName, setProjectName] = useState('');
  const [repoUrl, setRepoUrl] = useState('');
  const [branch, setBranch] = useState('');
  const [authorized, setAuthorized] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  const urlCheck = repoUrl.trim() ? validateRepositoryUrl(repoUrl) : null;

  const validate = (): boolean => {
    const e: Record<string, string> = {};
    if (projectName.trim().length < 2) e.name = 'Enter a project name (at least 2 characters).';
    const check = validateRepositoryUrl(repoUrl);
    if (!check.valid) e.url = check.error ?? 'Invalid repository URL.';
    const branchCheck = validateBranchName(branch);
    if (!branchCheck.valid) e.branch = branchCheck.error ?? 'Branch name contains invalid characters.';
    if (!authorized) e.auth = 'Authorization confirmation is required before scanning.';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = (ev: FormEvent) => {
    ev.preventDefault();
    if (validate()) setConfirmOpen(true);
  };

  const confirm = async () => {
    setBusy(true);
    try {
      const result = await createProject({
        project_name: projectName.trim(),
        repository_url: repoUrl.trim(),
        branch: branch.trim() || undefined,
        authorization_confirmed: true,
      });
      toast('success', 'Scan submitted. Tracking progress…');
      setConfirmOpen(false);
      navigate(`/scan/${result.data.scan_project_id}/progress`);
    } catch (err) {
      setConfirmOpen(false);
      setErrors({ form: err instanceof Error ? err.message : 'Could not submit the scan.' });
    } finally { setBusy(false); }
  };

  return (
    <div className="min-w-0 mx-auto max-w-3xl">
      <PageHeading title="New Scan"
        subtitle="Submit a Git repository URL. VibeGuard validates it, processes it in isolation, and scans it with security analysis tools — your code is never executed." />

      <Card className="min-w-0 overflow-hidden p-4 min-[420px]:p-6 sm:p-8">
        <form onSubmit={submit} noValidate className="space-y-5">
          <Field label="Project name" htmlFor="scan-name" error={errors.name}>
            <Input id="scan-name" value={projectName} invalid={!!errors.name}
              placeholder="e.g. Task Manager API" onChange={(e) => setProjectName(e.target.value)} className="min-h-11 w-full min-w-0" />
          </Field>
          <Field label="Git repository URL" htmlFor="scan-url" error={errors.url}
            hint={!errors.url && urlCheck?.valid ? 'URL format looks valid. Repository access is verified before scanning.' : undefined}>
            <div className="relative">
              <GitBranch size={16} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[#94A3B8]" aria-hidden />
              <Input id="scan-url" value={repoUrl} invalid={!!errors.url} inputMode="url"
                placeholder="https://github.com/owner/repository"
                onChange={(e) => setRepoUrl(e.target.value)} className="min-h-11 w-full min-w-0 pl-9 font-mono text-[13px]" />
            </div>
          </Field>
          <Field label="Branch (optional)" htmlFor="scan-branch" error={errors.branch}
            hint="Leave empty to scan the repository default branch.">
            <Input id="scan-branch" value={branch} invalid={!!errors.branch}
              placeholder="main" onChange={(e) => setBranch(e.target.value)} className="min-h-11 w-full min-w-0" />
          </Field>

          <div className="min-w-0 space-y-3 rounded-xl border border-[#1E2C44] bg-[#0D1423] p-4 text-sm leading-relaxed break-words text-[#94A3B8]">
            <p className="flex min-w-0 gap-2.5"><Info size={16} className="mt-0.5 shrink-0 text-[#22D3EE]" aria-hidden />
              <span className="min-w-0 flex-1">Supported hosts: <strong className="text-[#E2E8F0]">{SUPPORTED_HOSTS.join(', ')}</strong> over HTTPS only.
              Repositories are submitted by URL only.</span></p>
            <p className="flex min-w-0 gap-2.5"><Lock size={16} className="mt-0.5 shrink-0 text-[#22D3EE]" aria-hidden />
              <span className="min-w-0 flex-1">Private repositories require secure authorization.
              <strong className="text-[#E2E8F0]"> Never paste a personal access token</strong> into the URL field — URLs with embedded credentials are rejected.</span></p>
            <p className="flex min-w-0 gap-2.5"><ShieldCheck size={16} className="mt-0.5 shrink-0 text-[#22D3EE]" aria-hidden />
              <span className="min-w-0 flex-1">Repository content is treated as untrusted: isolated processing, resource limits, and no automatic execution of repository scripts.</span></p>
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
          <Button type="submit" className="min-h-12 w-full py-3 text-[15px]">
            <ScanSearch size={17} aria-hidden /> Review &amp; Start Scan
          </Button>
        </form>
      </Card>

      <ConfirmDialog open={confirmOpen} busy={busy} confirmLabel="Start Scan"
        title="Confirm scan submission" onClose={() => setConfirmOpen(false)} onConfirm={() => void confirm()}
        body={(
          <div className="space-y-3">
            <p>VibeGuard will validate and scan this repository:</p>
            <dl className="space-y-2 rounded-xl border border-[#1E2C44] bg-[#0D1423] p-4">
              <div><dt className="sx-meta">Project</dt><dd className="font-medium break-words text-[#F1F5F9]">{projectName.trim()}</dd></div>
              <div><dt className="sx-meta">Repository</dt><dd className="font-mono text-[13px] break-all text-[#F1F5F9]">{repoUrl.trim()}</dd></div>
              <div><dt className="sx-meta">Branch</dt><dd className="font-medium break-all text-[#F1F5F9]">{branch.trim() || 'Repository default'}</dd></div>
            </dl>
            <p className="text-[13px] text-[#94A3B8]">
              You confirmed you own this repository or have explicit permission to scan it.
            </p>
          </div>
        )} />
    </div>
  );
}
