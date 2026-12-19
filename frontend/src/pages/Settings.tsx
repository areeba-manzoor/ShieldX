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
  const [name, setName] = useState(session.user.full_name);
  const [nameError, setNameError] = useState('');
  const [signOutOpen, setSignOutOpen] = useState(false);

  useEffect(() => { setName(session.user.full_name); }, [session.user.full_name]);

  const saveProfile = (ev: FormEvent) => {
    ev.preventDefault();
    if (name.trim().length < 2) { setNameError('Enter your full name.'); return; }
    setNameError('');
    if (DATA_MODE === 'api') {
      // No profile-update endpoint exists yet: never claim a server save.
      toast('info', "Profile updates aren't available yet. Nothing was changed.");
      return;
    }
    onSessionChange({ ...session, user: { ...session.user, full_name: name.trim() } });
    toast('success', 'Profile updated.');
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
            <CardHeader title="Profile information" subtitle="Your name as it appears across SHIELD-X." />
            <form onSubmit={saveProfile} noValidate className="min-w-0 space-y-4 p-4 sm:p-5">
              <Field label="Full name" htmlFor="settings-name" error={nameError}>
                <Input id="settings-name" value={name} invalid={!!nameError} autoComplete="name"
                  onChange={(e) => setName(e.target.value)} className="min-h-11 w-full min-w-0" />
              </Field>
              <Field label="Email" htmlFor="settings-email"
                hint="Contact your workspace administrator to change your email address.">
                <Input id="settings-email" type="email" value={session.user.email} disabled className="min-h-11 w-full min-w-0" />
              </Field>
              <Button type="submit" className="min-h-11 w-full sm:w-auto">Save profile</Button>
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
                <dd className="mt-0.5 font-mono text-xs break-all">{session.user.user_id}</dd></div>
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
                Password changes are handled through a verified email flow. For your
                security, SHIELD-X never displays or stores your password in the browser.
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
                'Use HTTPS URLs from GitHub, GitLab, or Bitbucket. Never embed credentials or personal access tokens in the URL.',
                'Private repositories require secure authorization — never share tokens in chat, issues, or code.',
                'Repository content is untrusted: it is processed in isolation and never executed by default.',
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
              ['What is stored', 'Account details, submitted repository URLs, scan status, scanner findings (with secrets redacted), and generated reports — matching the four-table design: Users, Projects_Scans, Findings, Reports.'],
              ['AI data minimization', 'AI receives only the finding context needed to explain it. Credentials and full source code are not sent for explanation.'],
              ['Evidence handling', 'Secret values are redacted in evidence, logs, and reports. If a real secret is ever exposed, rotate it immediately.'],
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
