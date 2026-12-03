import { useState, type FormEvent } from 'react';
import { supabase } from './supabase';
import { pixoraBackgroundStyle, pixoraIconUrl } from './appAssets';

type AuthDialogProps = {
  onClose: () => void;
  startAtWelcome?: boolean;
};

type AuthMode = 'sign-in' | 'sign-up' | 'forgot';
type AuthStep =
  | 'form'
  | 'phone-signup'
  | 'set-email'
  | 'email-signup'
  | 'email-recovery'
  | 'phone-recovery'
  | 'new-password';
type RecoveryMethod = 'email' | 'phone';

function normalizePhone(value: string): string {
  const phone = value.replace(/[\s().-]/g, '');
  if (!/^\+[1-9]\d{7,14}$/.test(phone)) {
    throw new Error('Enter your phone number with country code, for example +919876543210.');
  }
  return phone;
}

export default function AuthDialog({ onClose, startAtWelcome = false }: AuthDialogProps) {
  const client = supabase;
  const [welcomeVisible, setWelcomeVisible] = useState(startAtWelcome);
  const [mode, setMode] = useState<AuthMode>('sign-in');
  const [step, setStep] = useState<AuthStep>('form');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [recoveryMethod, setRecoveryMethod] = useState<RecoveryMethod>('email');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  if (!client) return null;

  const openForm = (nextMode: AuthMode) => {
    setMode(nextMode);
    setStep('form');
    setMessage('');
    setErrorMessage('');
    setOtp('');
    setWelcomeVisible(false);
  };

  if (welcomeVisible) {
    return (
      <div
        className="auth-backdrop auth-backdrop-welcome"
        style={pixoraBackgroundStyle}
        onMouseDown={event => {
          if (event.target === event.currentTarget) onClose();
        }}
      >
        <section className="auth-welcome" aria-label="Welcome to PIXORA">
          <div className="auth-entry-actions">
            <button className="auth-entry-button" type="button" onClick={() => openForm('sign-in')}>Login</button>
            <button className="auth-entry-button auth-entry-primary" type="button" onClick={() => openForm('sign-up')}>Sign up</button>
          </div>
        </section>
      </div>
    );
  }

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true);
    setMessage('');
    setErrorMessage('');

    try {
      if (step === 'phone-signup') {
        const { data, error } = await client.auth.verifyOtp({ phone, token: otp, type: 'sms' });
        if (error) throw error;
        if (!data.session) throw new Error('Phone verification did not create a session. Please try again.');

        setOtp('');
        setStep('set-email');
        setMessage('Phone verified. Confirm your email address to continue.');
        return;
      }

      if (step === 'set-email') {
        const { error } = await client.auth.updateUser({ email });
        if (error) throw error;
        setStep('email-signup');
        setMessage('Enter the OTP sent to your email to finish creating your account.');
        return;
      }

      if (step === 'email-signup') {
        const { data, error } = await client.auth.verifyOtp({ email, token: otp, type: 'email' });
        if (error) throw error;
        if (!data.session) throw new Error('Email verification did not complete. Please try again.');
        onClose();
        return;
      }

      if (step === 'email-recovery') {
        const { data, error } = await client.auth.verifyOtp({ email, token: otp, type: 'recovery' });
        if (error) throw error;
        if (!data.session) throw new Error('Email verification did not create a recovery session. Please try again.');
        setOtp('');
        setStep('new-password');
        setMessage('Email verified. Choose a new password.');
        return;
      }

      if (step === 'phone-recovery') {
        const { data, error } = await client.auth.verifyOtp({ phone, token: otp, type: 'sms' });
        if (error) throw error;
        if (!data.session) throw new Error('Phone verification did not create a recovery session. Please try again.');
        setOtp('');
        setStep('new-password');
        setMessage('Phone verified. Choose a new password.');
        return;
      }

      if (step === 'new-password') {
        const { error } = await client.auth.updateUser({ password });
        if (error) throw error;
        onClose();
        return;
      }

      if (mode === 'sign-up') {
        const { data, error } = await client.auth.signUp({ email, password });
        if (error) throw error;

        if (data.session) {
          onClose();
          return;
        }

        setStep('email-signup');
        setMessage('Enter the OTP sent to your email address to continue.');
        return;
      }

      if (mode === 'forgot') {
        if (recoveryMethod === 'email') {
          const { error } = await client.auth.resetPasswordForEmail(email);
          if (error) throw error;
          setStep('email-recovery');
          setMessage('Enter the recovery OTP sent to your email.');
        } else {
          const normalizedPhone = normalizePhone(phone);
          setPhone(normalizedPhone);
          const { error } = await client.auth.signInWithOtp({
            phone: normalizedPhone,
            options: { shouldCreateUser: false }
          });
          if (error) throw error;
          setStep('phone-recovery');
          setMessage('Enter the OTP sent to your phone to recover your account.');
        }
        return;
      }

      const credentials = identifier.includes('@')
        ? { email: identifier, password }
        : { phone: normalizePhone(identifier), password };
      const { error } = await client.auth.signInWithPassword(credentials);
      if (error) throw error;
      onClose();
    } catch (error) {
      console.error('Authentication failed.', error);
      setErrorMessage(error instanceof Error ? error.message : 'Authentication failed. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  const changeMode = (nextMode: AuthMode) => {
    setMode(nextMode);
    setStep('form');
    setMessage('');
    setErrorMessage('');
    setOtp('');
  };

  const heading = step === 'phone-signup'
    ? 'Verify your phone'
    : step === 'set-email'
      ? 'Add your email'
      : step === 'email-signup'
      ? 'Verify your email'
      : step === 'email-recovery' || step === 'phone-recovery'
        ? 'Verify your account'
        : step === 'new-password'
          ? 'Choose a new password'
          : mode === 'sign-in'
            ? 'Welcome back'
            : mode === 'sign-up'
              ? 'Create your account'
              : 'Recover your account';

  const description = step === 'phone-signup'
    ? `Enter the SMS code sent to ${phone}.`
    : step === 'set-email'
      ? 'Add a verified email address for account recovery.'
      : step === 'email-signup'
      ? `Enter the email code sent to ${email}.`
      : step === 'email-recovery'
        ? `Enter the recovery code sent to ${email}.`
        : step === 'phone-recovery'
          ? `Enter the SMS code sent to ${phone}.`
          : step === 'new-password'
            ? 'Your account is verified. Set a new password.'
            : mode === 'sign-in'
              ? 'Sign in to sync your PIXORA projects across devices.'
              : mode === 'sign-up'
                ? 'Verify your phone and email to create your account.'
                : 'Choose email or phone to receive a recovery OTP.';

  return (
    <div
      className="auth-backdrop"
      style={pixoraBackgroundStyle}
      onMouseDown={event => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        className="auth-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="auth-title"
      >
          <button
            className="auth-close"
            type="button"
            onClick={() => {
              if (startAtWelcome) {
                changeMode('sign-in');
                setWelcomeVisible(true);
              } else {
                onClose();
              }
            }}
            aria-label={startAtWelcome ? 'Back to welcome' : 'Close sign in'}
          >
            {startAtWelcome ? '←' : '×'}
          </button>
          <div className="auth-mark"><img src={pixoraIconUrl} alt="" /></div>
          <h2 id="auth-title">{heading}</h2>
          <p>{description}</p>

          <form onSubmit={submit}>
          {step === 'form' && mode === 'sign-in' && (
            <>
              <label htmlFor="auth-identifier">Email or phone number</label>
              <input
                id="auth-identifier"
                type="text"
                autoComplete="username"
                value={identifier}
                onChange={event => setIdentifier(event.target.value)}
                required
              />
              <label htmlFor="auth-password">Password</label>
              <input
                id="auth-password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={event => setPassword(event.target.value)}
                required
              />
              <button className="auth-inline-action" type="button" onClick={() => changeMode('forgot')}>
                Forgot password?
              </button>
            </>
          )}

          {step === 'form' && mode === 'sign-up' && (
            <>
              <label htmlFor="auth-email">Email</label>
              <input
                id="auth-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={event => setEmail(event.target.value)}
                required
              />
              <label htmlFor="auth-password">Password</label>
              <input
                id="auth-password"
                type="password"
                autoComplete="new-password"
                value={password}
                onChange={event => setPassword(event.target.value)}
                minLength={8}
                required
              />
            </>
          )}

          {step === 'set-email' && (
            <>
              <label htmlFor="auth-email">Email</label>
              <input
                id="auth-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={event => setEmail(event.target.value)}
                required
              />
            </>
          )}

          {step === 'form' && mode === 'forgot' && (
            <>
              <div className="auth-recovery-choice" aria-label="Recovery method">
                <button
                  type="button"
                  aria-pressed={recoveryMethod === 'email'}
                  onClick={() => setRecoveryMethod('email')}
                >
                  Email
                </button>
                <button
                  type="button"
                  aria-pressed={recoveryMethod === 'phone'}
                  onClick={() => setRecoveryMethod('phone')}
                >
                  Phone
                </button>
              </div>
              {recoveryMethod === 'email' ? (
                <>
                  <label htmlFor="auth-email">Email</label>
                  <input
                    id="auth-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={event => setEmail(event.target.value)}
                    required
                  />
                </>
              ) : (
                <>
                  <label htmlFor="auth-phone">Phone number</label>
                  <input
                    id="auth-phone"
                    type="tel"
                    autoComplete="tel"
                    value={phone}
                    onChange={event => setPhone(event.target.value)}
                    placeholder="+91 98765 43210"
                    required
                  />
                </>
              )}
            </>
          )}

          {(step === 'phone-signup' || step === 'email-signup'
            || step === 'email-recovery' || step === 'phone-recovery') && (
            <>
              <label htmlFor="auth-otp">One-time password</label>
              <input
                id="auth-otp"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                value={otp}
                onChange={event => setOtp(event.target.value)}
                maxLength={10}
                required
              />
            </>
          )}

          {step === 'new-password' && (
            <>
              <label htmlFor="auth-password">New password</label>
              <input
                id="auth-password"
                type="password"
                autoComplete="new-password"
                value={password}
                onChange={event => setPassword(event.target.value)}
                minLength={8}
                required
              />
            </>
          )}

          {message && <p className="auth-message" role="status">{message}</p>}
          {errorMessage && <p className="auth-error" role="alert">{errorMessage}</p>}

          <button className="auth-submit" type="submit" disabled={busy}>
            {busy
              ? 'Please wait…'
              : step === 'form'
                ? mode === 'sign-in' ? 'Sign in' : mode === 'sign-up' ? 'Continue' : 'Send OTP'
                : step === 'new-password'
                  ? 'Update password'
                  : step === 'set-email'
                    ? 'Send email OTP'
                  : 'Verify OTP'}
          </button>
          </form>

          {step === 'form' && mode !== 'sign-up' && (
            <button
              className="auth-mode-toggle"
              type="button"
              onClick={() => changeMode(mode === 'sign-in' ? 'sign-up' : 'sign-in')}
            >
              {mode === 'sign-in' ? 'New to PIXORA? Create an account' : 'Back to sign in'}
            </button>
          )}
          {step === 'form' && mode === 'sign-up' && (
            <button className="auth-mode-toggle" type="button" onClick={() => changeMode('sign-in')}>
              Already have an account? Sign in
            </button>
          )}
      </section>
    </div>
  );
}
