import { useState } from 'react';
import {
  ArrowLeft, Bug, CheckCircle2, Copy, FileBarChart2, GitBranch, History, Sparkles,
} from 'lucide-react';
import { FINDING_STATUSES, type FindingStatus } from '../types';
import { DATA_MODE, getFinding, getScan, updateLocalFindingStatus } from '../lib/api';
import { formatDate } from '../lib/router';
import { useAsync } from '../components/shared';
import {
  Button, Card, CardHeader, CodeSnippet, EmptyState, ErrorState, LinkButton, PageHeading,
  PageSkeleton, Select, SeverityBadge, StatusPill, useToast,
} from '../components/ui';

export function FindingDetail({ findingId }: { findingId: string }) {
  const toast = useToast();
  const q = useAsync(() => getFinding(findingId), [findingId]);
  const finding = q.data;
  const scanQ = useAsync(
    async () => finding ? getScan(finding.scan_project_id) : { data: null },
    [finding?.scan_project_id],
  );
  const [statusDraft, setStatusDraft] = useState<FindingStatus | ''>('');

  if (q.loading) return <PageSkeleton />;
  if (q.error) return <ErrorState message={q.error} onRetry={() => void q.reload()} />;
  if (!finding) {
    return (
      <Card><EmptyState icon={<Bug size={26} aria-hidden />} title="Finding not found"
        body="This finding does not exist or you do not have access to it."
        action={<LinkButton to="/findings">Back to Findings</LinkButton>} /></Card>
    );
  }
  const scan = scanQ.data;
  const canUpdateStatus = DATA_MODE === 'sample';

  const copyReference = async () => {
    const ref = `${finding.rule_id} · ${finding.file_path}:${finding.line_number} · ${finding.finding_id}`;
    try { await navigator.clipboard.writeText(ref); toast('success', 'Finding reference copied.'); }
    catch { toast('error', 'Copy failed — select the reference manually.'); }
  };
  const applyStatus = () => {
    if (!statusDraft || statusDraft === finding.status) return;
    if (!canUpdateStatus) {
      toast('info', "Status updates aren't available yet. Nothing was changed.");
      return;
    }
    updateLocalFindingStatus(finding.finding_id, statusDraft);
    q.setData({ ...finding, status: statusDraft });
    toast('success', `Finding status updated to ${statusDraft}.`);
    setStatusDraft('');
  };

  return (
    <div className="min-w-0 mx-auto max-w-5xl">
      <LinkButton to="/findings" variant="ghost" className="mb-4 min-h-11 px-2">
        <ArrowLeft size={15} aria-hidden /> Back to Findings
      </LinkButton>
      <PageHeading title={finding.title}
        subtitle={`Detected by ${finding.scanner ?? 'security scanner'}${finding.detected_at ? ` · ${formatDate(finding.detected_at)}` : ''}`}
        />

      <div className="mb-6 flex flex-wrap items-center gap-2.5">
        <SeverityBadge severity={finding.severity} />
        <StatusPill status={finding.status} />
        <span className="max-w-full rounded-full border border-[#2B3D5C] bg-[#0D1423] px-2.5 py-0.5 font-mono text-[11px] break-all text-[#94A3B8]">
          {finding.rule_id || 'Rule ID not provided'}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-[1.55fr_1fr] [&>*]:min-w-0">
        <div className="min-w-0 space-y-4 sm:space-y-6">
          <Card className="min-w-0 overflow-hidden">
            <CardHeader title="Original scanner finding" subtitle="The normalized finding record has no code-evidence field; scanner output in report JSON may include additional data." />
            <div className="min-w-0 space-y-3 p-4 text-sm leading-relaxed break-words text-[#CBD5E1] sm:p-5">
              <p>{finding.description || 'The backend did not include a finding description.'}</p>
              <p className="text-[13px] text-[#94A3B8]">
                Location: {finding.file_path || 'not recorded'}{finding.line_number != null ? `:${finding.line_number}` : ''}
              </p>
              {finding.recommendation && (
                <section className="border-t border-[#1E2C44] pt-3">
                  <h3 className="mb-1.5 font-semibold text-[#F1F5F9]">Scanner recommendation</h3>
                  <p>{finding.recommendation}</p>
                </section>
              )}
            </div>
          </Card>

          <Card className="min-w-0 overflow-hidden">
            <CardHeader title="Explanation" subtitle="AI-generated advisory content — not scanner evidence" />
            <div className="min-w-0 space-y-5 p-4 text-sm leading-relaxed break-words text-[#CBD5E1] sm:p-5">
              <p className="flex items-start gap-2.5 rounded-[10px] border border-cyan-500/30 bg-cyan-500/8 px-3.5 py-3 text-cyan-100">
                <Sparkles size={15} className="mt-0.5 shrink-0 text-[#22D3EE]" aria-hidden />
                The scanner detected this issue. The explanation, impact, and remediation below are
                AI-assisted guidance to help you understand and fix it.
              </p>
              {finding.explanation ? (
                <section><h3 className="mb-1.5 font-semibold text-[#F1F5F9]">What the issue is</h3><p>{finding.explanation}</p></section>
              ) : (
                <p className="rounded-[10px] border border-[#2B3D5C] bg-[#0D1423] px-3.5 py-3 text-[#94A3B8]">
                  No AI explanation is stored for this finding.
                </p>
              )}
              {finding.impact && (
                <section><h3 className="mb-1.5 font-semibold text-[#F1F5F9]">Potential impact</h3><p>{finding.impact}</p></section>
              )}
              <section>
                <h3 className="mb-1.5 font-semibold text-[#F1F5F9]">Recommended remediation</h3>
                <p>{finding.remediation || 'No AI remediation was stored for this finding.'}</p>
                {finding.remediation_code && (
                  <div className="mt-3 min-w-0 overflow-x-auto"><CodeSnippet code={finding.remediation_code} title="secure approach (example)" /></div>
                )}
              </section>
              {finding.verification && (
                <section>
                  <h3 className="mb-1.5 flex items-center gap-2 font-semibold text-[#F1F5F9]">
                    <CheckCircle2 size={15} className="text-emerald-400" aria-hidden /> Verification guidance
                  </h3>
                  <p>{finding.verification}</p>
                  <p className="mt-2 text-[13px] text-[#94A3B8]">
                    A comparison may show that a finding was not returned in a later scan; the current API does not verify fixes.
                  </p>
                </section>
              )}
            </div>
          </Card>
        </div>

        <div className="min-w-0 space-y-4 sm:space-y-6">
          <Card className="min-w-0 overflow-hidden">
            <CardHeader title="Location" />
            <dl className="grid grid-cols-1 gap-3.5 p-4 text-sm sm:p-5">
              <div><dt className="sx-meta">Repository</dt>
                <dd className="mt-0.5 font-mono text-[13px] break-all">{scan?.repository_url ?? '—'}</dd></div>
              <div><dt className="sx-meta">Branch</dt>
                <dd className="mt-0.5 flex min-w-0 items-center gap-1.5 break-all"><GitBranch size={13} className="shrink-0" aria-hidden /> {scan?.branch ?? 'Default branch (name unavailable)'}</dd></div>
              <div><dt className="sx-meta">File</dt>
                <dd className="mt-0.5 font-mono text-[13px] break-all">{finding.file_path || 'Not recorded'}</dd></div>
              <div><dt className="sx-meta">Line</dt><dd className="mt-0.5 font-medium">{finding.line_number ?? 'Not recorded'}</dd></div>
              <div><dt className="sx-meta">Project</dt><dd className="mt-0.5 font-medium break-words">{scan?.project_name ?? '—'}</dd></div>
            </dl>
          </Card>

          <Card className="min-w-0 overflow-hidden">
            <CardHeader title="Actions" />
            <div className="space-y-2.5 p-4 sm:p-5">
              <Button variant="secondary" className="min-h-11 w-full" onClick={() => void copyReference()}>
                <Copy size={15} aria-hidden /> Copy finding reference
              </Button>
              <LinkButton to={`/scan/${finding.scan_project_id}/progress`} variant="secondary" className="min-h-11 w-full">
                <History size={15} aria-hidden /> View related scan
              </LinkButton>
              <LinkButton to={`/report/${finding.scan_project_id}`} variant="secondary" className="min-h-11 w-full">
                <FileBarChart2 size={15} aria-hidden /> View security report
              </LinkButton>
            </div>
          </Card>

          <Card className="min-w-0 overflow-hidden">
            <CardHeader title="Finding status"
              subtitle={canUpdateStatus
                ? 'Track remediation progress for this finding.'
                : "Status updates aren't available yet."} />
            <div className="space-y-3 p-4 sm:p-5">
              <Select aria-label="New finding status" value={statusDraft} className="min-h-11 w-full min-w-0"
                disabled={!canUpdateStatus}
                onChange={(e) => setStatusDraft(e.target.value as FindingStatus)}>
                <option value="">Current: {finding.status}</option>
                {FINDING_STATUSES.filter((s) => s !== finding.status).map((s) => <option key={s}>{s}</option>)}
              </Select>
              <Button className="min-h-11 w-full" disabled={!canUpdateStatus || !statusDraft} onClick={applyStatus}>
                {canUpdateStatus ? 'Update status' : 'Update unavailable'}
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
