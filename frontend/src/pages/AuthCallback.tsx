import { useEffect, useState, type FormEvent } from 'react';
import { AlertCircle, CheckCircle2, LoaderCircle, MailCheck } from 'lucide-react';
import { ApiError, resendVerificationEmail, verifyEmailAccessToken } from '../lib/api';
import { navigate } from '../lib/router';
import { Button, Field, Input } from '../components/ui';

type VerificationState = 'verifying' | 'verified' | 'expired' | 'failed';

export function AuthCallback() {
  const [state, setState] = useState<VerificationState>('verifying');
  const [message, setMessage] = useState('');
  const [email, setEmail] = useState('');
  const [resendBusy, setResendBusy] = useState(false);
  const [resendMessage, setResendMessage] = useState('');

  useEffect(() => {
    let active = true;
    const fragment = new URLSearchParams(window.location.hash.replace(/^#/, ''));
    const query = new URLSearchParams(window.location.search);
    const errorCode = fragment.get('error_code') ?? query.get('error_code') ?? '';
    const errorDescription = fragment.get('error_description')
      ?? query.get('error_description')
      ?? fragment.get('error')
      ?? query.get('error')
      ?? '';
    const verificationError = errorDescription || errorCode;
    const verificationType = fragment.get('type') ?? query.get('type');
    const accessToken = fragment.get('access_token') ?? query.get('access_token');

    window.history.replaceState(window.history.state, document.title, window.location.pathname);

    if (verificationError) {
      const expired = /expired|invalid|otp/i.test(verificationError);
      setState(expired ? 'expired' : 'failed');
      setMessage(expired
        ? 'This verification link is invalid or has expired. Request a new email and use its latest link.'
        : verificationError);
      return () => { active = false; };
    }
    if (verificationType !== 'signup') {
      setState('failed');
      setMessage('This is not a signup verification link. Use the confirmation email sent after registration.');
      return () => { active = false; };
    }
    if (!accessToken) {
      setState('failed');
      setMessage('The verification link did not include a valid token. Request a new email and try again.');
      return () => { active = false; };
    }

    verifyEmailAccessToken(accessToken).then(() => {
      if (active) setState('verified');
    }).catch((error: unknown) => {
      if (!active) return;
      if (error instanceof ApiError && error.status === 401) {
        setState('expired');
        setMessage('This verification link is invalid or has expired. Request a new email and use its latest link.');
      } else {
        setState('failed');
        setMessage(error instanceof Error ? error.message : 'Email verification could not be completed.');
      }
    });

    return () => { active = false; };
  }, []);

  const resend = async (event: FormEvent) => {
    event.preventDefault();
    setResendBusy(true);
    setResendMessage('');
    try {
      setResendMessage(await resendVerificationEmail(email.trim()));
    } catch (error) {
      setResendMessage(error instanceof Error ? error.message : 'Could not resend the verification email. Try again.');
    } finally {
      setResendBusy(false);
    }
  };

  const isPending = state === 'verifying';
  const isVerified = state === 'verified';
  return (
    <main className="sx-ambient sx-page-enter flex min-h-[65vh] items-center justify-center px-4 py-10 text-[#F1F5F9]">
      <section className="sx-card w-full max-w-lg p-6 sm:p-8" aria-labelledby="verification-title">
        <div className="flex items-start gap-3">
          {isPending ? <LoaderCircle size={22} className="mt-1 shrink-0 animate-spin text-[#22D3EE]" aria-hidden />
            : isVerified ? <CheckCircle2 size={22} className="mt-1 shrink-0 text-emerald-400" aria-hidden />
              : state === 'expired' ? <MailCheck size={22} className="mt-1 shrink-0 text-amber-300" aria-hidden />
                : <AlertCircle size={22} className="mt-1 shrink-0 text-red-300" aria-hidden />}
          <div className="min-w-0">
            <h1 id="verification-title" className="text-xl font-bold">
              {isPending ? 'Verifying your email…' : isVerified ? 'Email verified' : 'Email verification failed'}
            </h1>
            <p role={isPending || isVerified ? 'status' : 'alert'} aria-live="polite" className="mt-2 text-sm leading-relaxed text-[#CBD5E1]">
              {isPending
                ? 'Checking the verification result with the SHIELD-X service.'
                : isVerified
                  ? 'Your email is verified. You can now sign in with your email and password.'
                  : message}
            </p>
          </div>
        </div>

        {isVerified ? (
          <Button className="mt-6 min-h-11 w-full" onClick={() => navigate('/login')}>
            Continue to sign in
          </Button>
        ) : !isPending && (
          <>
            <form onSubmit={resend} className="mt-6 space-y-3">
              <Field label="Email address" htmlFor="verification-email">
                <Input id="verification-email" type="email" autoComplete="email" value={email}
                  onChange={(event) => setEmail(event.target.value)} placeholder="you@company.com"
                  className="min-h-11 w-full" required />
              </Field>
              <Button type="submit" disabled={resendBusy} className="min-h-11 w-full">
                {resendBusy ? 'Sending…' : 'Resend verification email'}
              </Button>
              {resendMessage && <p role="status" aria-live="polite" className="text-sm text-[#CBD5E1]">{resendMessage}</p>}
            </form>
            <button type="button" onClick={() => navigate('/login')}
              className="mt-3 min-h-11 w-full text-sm font-medium text-[#22D3EE] hover:underline">
              Back to sign in
            </button>
          </>
        )}
      </section>
    </main>
  );
}
