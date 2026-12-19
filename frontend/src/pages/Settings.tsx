import { useEffect, useState, type FormEvent } from 'react';
import { GitBranch, Info, KeyRound, LogOut, MonitorSmartphone, ShieldCheck, UserRound } from 'lucide-react';
import type { AuthSession } from '../types';
import { formatDate } from '../lib/router';
import { DATA_MODE } from '../lib/api';
import {
  Button, Card, CardHeader, ConfirmDialog, Field, Input, PageHeading, Tabs, useToast,
} from '../components/ui';

type Section = 'profile' | 'security' | 'privacy';

export function Settings({ session, onSessionChange, onLogout }: {
  session: AuthSession;
  onSessionChange: (s: AuthSession) => void;
  onLogout: () => void;
}) {
  const toast = useToast();
  const [section, setSection] = useState<Section>('profile');
  const [name, setName] = useState(session.user.full_name ?? '');
  const [nameError, setNameError] = useState('');
  const [signOutOpen, setSignOutOpen] = useState(false);

  useEffect(() => { setName(session.user.full_name ?? ''); }, [session.user.full_name]);

  const saveProfile = (ev: FormEvent) => {
    ev.preventDefault();
    if (name.trim().length < 2) { setNameError('Enter your full name.'); return; }
    setNameError('');
    if (DATA_MODE === 'api') {
      return;
    }
    onSessionChange({ ...session, user: { ...session.user, full_name: name.trim() } });
    toast('success', 'Sample profile updated in this browser preview.');
  };

  return (
    <div className="min-w-0 mx-auto max-w-4xl">
      <PageHeading title="Settings" subtitle="Account, security, repository authorization, and privacy." />
      <div className="mb-6 max-w-lg overflow-x-auto pb-1 [-webkit-overflow-scrolling:touch]">
        <Tabs label="Settings sections" value={section} onChange={setSection} tabs={[
          { value: 'profile', label: 'Profile' },
          { value: 'security', label: 'Security' },
          { value: 'privacy', label: 'Privacy' },
        ]} />
      </div>

      {section === 'profile' && (
        <div className="space-y-6">
          <Card className="min-w-0 overflow-hidden">
            <CardHeader title="Profile information" subtitle={DATA_MODE === 'api'
              ? 'Profile editing is unavailable because the backend has no profile-update endpoint.'
              : 'Your name as it appears in this local sample preview.'} />
            <form onSubmit={saveProfile} noValidate className="min-w-0 space-y-4 p-4 sm:p-5">
              <Field label="Full name" htmlFor="settings-name" error={nameError}>
                <Input id="settings-name" value={name} invalid={!!nameError} autoComplete="name"
                  disabled={DATA_MODE === 'api'}
                  onChange={(e) => setName(e.target.value)} className="min-h-11 w-full min-w-0" />
              </Field>
              <Field label="Email" htmlFor="settings-email"
                hint="Email address changes are not available in this application.">
                <Input id="settings-email" type="email" value={session.user.email} disabled className="min-h-11 w-full min-w-0" />
              </Field>
              <Button type="submit" disabled={DATA_MODE === 'api'} className="min-h-11 w-full sm:w-auto">
                {DATA_MODE === 'api' ? 'Profile editing unavailable' : 'Save sample profile'}
              </Button>
            </form>
          </Card>
          <Card className="min-w-0 overflow-hidden">
            <CardHeader title="Account details" />
            <dl className="grid grid-cols-1 gap-x-8 gap-y-4 p-4 text-sm sm:grid-cols-2 sm:p-5 [&>*]:min-w-0">
              <div><dt className="sx-meta">Account type</dt>
                <dd className="mt-0.5 flex items-center gap-2 font-medium">
                  <UserRound size={15} className="text-[#22D3EE]" aria-hidden />
                  SHIELD-X account
                </dd></div>
              <div><dt className="sx-meta">Member since</dt>
                <dd className="mt-0.5 font-medium">{formatDate(session.user.created_at)}</dd></div>
              <div><dt className="sx-meta">User ID</dt>
                <dd className="mt-0.5 font-mono text-xs break-all">{session.user.id}</dd></div>
              <div><dt className="sx-meta">Credentials</dt>
                <dd className="mt-0.5 font-medium break-words">Never displayed or stored in the frontend</dd></div>
            </dl>
          </Card>
        </div>
      )}

      {section === 'security' && (
        <div className="space-y-6">
          <Card className="min-w-0 overflow-hidden">
            <CardHeader title="Password" subtitle="Keep your account secure" />
            <div className="flex min-w-0 items-start gap-3 p-4 text-sm leading-relaxed break-words text-[#CBD5E1] sm:p-5">
              <KeyRound size={18} className="mt-0.5 shrink-0 text-[#22D3EE]" aria-hidden />
              <p>
                Password reset and password changes are not available through this application.
                The password field is sent only to the authentication service during sign-in or registration.
              </p>
            </div>
          </Card>
          <Card className="min-w-0 overflow-hidden">
            <CardHeader title="Sessions" subtitle="This browser session" />
            <div className="flex min-w-0 flex-col gap-4 p-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:p-5">
              <p className="flex min-w-0 flex-1 items-start gap-3 text-sm leading-relaxed break-words text-[#CBD5E1]">
                <MonitorSmartphone size={18} className="mt-0.5 shrink-0 text-[#22D3EE]" aria-hidden />
                <span className="min-w-0 flex-1 break-all">
                  Signed in as <strong className="break-all">{session.user.email}</strong>.
                  Expired or unauthorized sessions are cleared automatically and you are
                  returned to sign-in.
                </span>
              </p>
              <Button variant="danger" className="min-h-11 w-full sm:w-auto" onClick={() => setSignOutOpen(true)}>
                <LogOut size={15} aria-hidden /> Sign out
              </Button>
            </div>
          </Card>
          <Card className="min-w-0 overflow-hidden">
            <CardHeader title="Repository authorization guidance" />
            <ul className="space-y-3 p-4 text-sm leading-relaxed break-words text-[#CBD5E1] sm:p-5">
              {[
                'Only submit repositories you own or have explicit permission to scan.',
                'The current scanner accepts public GitHub HTTPS URLs only. Private repositories and other Git hosts are not supported.',
                'Never embed credentials or personal access tokens in the URL.',
                'Repository code is downloaded for scanning and is not executed by the scanner workflow.',
              ].map((t) => (
                <li key={t} className="flex min-w-0 gap-2.5">
                  <GitBranch size={15} className="mt-0.5 shrink-0 text-[#22D3EE]" aria-hidden /> <span className="min-w-0 flex-1 break-words">{t}</span>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      )}

      {section === 'privacy' && (
        <Card className="min-w-0 overflow-hidden">
          <CardHeader title="Privacy information" />
          <div className="min-w-0 space-y-4 p-4 text-sm leading-relaxed break-words text-[#CBD5E1] sm:p-5">
            {[
              ['What is stored', 'Account details, submitted repository URLs, scan status, scanner finding metadata, recommendations, and report JSON — matching the four-table design: Users, Projects_Scans, Findings, Reports.'],
              ['AI data sent for explanations', 'The backend sends selected finding fields, such as title, description, scanner, rule, location, and recommendation, to its configured AI provider. It applies pattern-based redaction to selected text, which may not catch every secret.'],
              ['Finding data', 'Normalized finding records have no code-evidence field, but report JSON may contain additional raw scanner output. Review a report before sharing it.'],
              ['Honest limits', 'SHIELD-X does not guarantee an application is completely secure and is not a replacement for a professional security audit.'],
            ].map(([t, b]) => (
              <section key={t} className="flex min-w-0 gap-3">
                <ShieldCheck size={17} className="mt-0.5 shrink-0 text-[#22D3EE]" aria-hidden />
                <p className="min-w-0 flex-1 break-words"><strong className="text-[#F1F5F9]">{t}.</strong> {b}</p>
              </section>
            ))}
            <p className="flex items-start gap-2.5 rounded-[10px] border border-[#2B3D5C] bg-[#0D1423] px-3.5 py-3 text-[13px] text-[#94A3B8]">
              <Info size={15} className="mt-0.5 shrink-0 text-[#22D3EE]" aria-hidden />
              For data export or account deletion, contact your workspace administrator.
              See our <a href="#/privacy" className="font-medium text-[#22D3EE] hover:underline">Privacy Policy</a> for details.
            </p>
          </div>
        </Card>
      )}

      <ConfirmDialog open={signOutOpen} title="Sign out" confirmLabel="Sign out"
        onClose={() => setSignOutOpen(false)}
        onConfirm={() => { setSignOutOpen(false); onLogout(); }}
        body={<p>Sign out of SHIELD-X on this browser?</p>} />
    </div>
  );
}
