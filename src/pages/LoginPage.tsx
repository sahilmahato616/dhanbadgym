import React, { useEffect, useState } from 'react';
import { CheckCircle2, Dumbbell, KeyRound, Mail, RefreshCw, ShieldCheck, UserCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';

type PortalTab = 'member' | 'trainer' | 'admin';
type AuthMode = 'signin' | 'register' | 'reset';

export const LoginPage: React.FC = () => {
  const {
    user,
    role,
    isAdmin,
    isTrainer,
    loginWithGoogle,
    loginWithEmail,
    registerWithEmail,
    sendPasswordReset,
    resendVerificationEmail,
    reloadCurrentUser,
    logout,
    navigate,
    authError,
    clearAuthError,
    subAnchor,
  } = useApp();

  const [selectedPortal, setSelectedPortal] = useState<PortalTab>('member');
  const [authMode, setAuthMode] = useState<AuthMode>('signin');
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [nameInput, setNameInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');

  useEffect(() => {
    if (subAnchor === 'admin' || subAnchor === 'trainer' || subAnchor === 'member') {
      setSelectedPortal(subAnchor);
    }
  }, [subAnchor]);

  const handleGoogleSignIn = async () => {
    setBusy(true);
    setStatusMessage('');
    try {
      await loginWithGoogle();
    } catch {
      // handled in context
    } finally {
      setBusy(false);
    }
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearAuthError();
    setStatusMessage('');
    setBusy(true);
    try {
      if (authMode === 'signin') {
        await loginWithEmail(emailInput, passwordInput);
      } else if (authMode === 'register') {
        await registerWithEmail(emailInput, passwordInput, nameInput);
        setStatusMessage(
          'Account created! A verification email has been sent to your inbox. Please verify your email and click Refresh Status.'
        );
      } else if (authMode === 'reset') {
        await sendPasswordReset(emailInput);
        setStatusMessage('Password reset link sent to your email address. Check your inbox and spam folder.');
      }
    } catch {
      // error stored in authError
    } finally {
      setBusy(false);
    }
  };

  const handleResendVerification = async () => {
    setBusy(true);
    setStatusMessage('');
    try {
      await resendVerificationEmail();
      setStatusMessage('Verification email re-sent. Open the link in your inbox, then click Refresh Verification.');
    } catch {
      // error stored in authError
    } finally {
      setBusy(false);
    }
  };

  const handleRefreshVerification = async () => {
    setBusy(true);
    setStatusMessage('');
    try {
      await reloadCurrentUser();
    } finally {
      setBusy(false);
    }
  };

  const portalMeta: Record<
    PortalTab,
    { title: string; subtitle: string; icon: React.ReactNode; accessNote: string }
  > = {
    member: {
      title: 'Member Login Portal',
      subtitle: 'Access Student Zone, membership status, expiry dates, attendance, and workout progress.',
      icon: <UserCheck className="w-6 h-6 text-[#E50920]" />,
      accessNote:
        'Sign in with Email & Password or your Google account matching your gym membership profile.',
    },
    trainer: {
      title: 'Trainer Login Portal',
      subtitle: 'Access assigned athletes, log daily attendance, and update strength & body metrics.',
      icon: <Dumbbell className="w-6 h-6 text-[#E50920]" />,
      accessNote:
        'Trainer permissions are verified against your account role assigned by DHANBAD GYM Administration.',
    },
    admin: {
      title: 'Admin Login Portal',
      subtitle: 'Manage website CMS, Visual Editor, members, plans, trainers, attendance, payments, and reports.',
      icon: <ShieldCheck className="w-6 h-6 text-[#E50920]" />,
      accessNote:
        'Restricted strictly to authorized DHANBAD GYM administrators with a verified email identity.',
    },
  };

  const currentMeta = portalMeta[selectedPortal];

  return (
    <div className="bg-[#080808] text-white min-h-[75vh] py-12 sm:py-16 px-4 sm:px-6">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-8 sm:mb-10 space-y-2">
          <p className="text-xs font-semibold tracking-[0.24em] text-[#E50920] uppercase">
            Role-Based Access Control
          </p>
          <h1 className="font-display text-3xl sm:text-4xl uppercase text-white">Secure Login Portals</h1>
          <p className="text-sm text-[#C7C7C7]">
            Select your portal and authenticate with Email &amp; Password or Google Sign-In.
          </p>
        </div>

        {/* 3 Separate Login Portal Selectors */}
        <div className="grid grid-cols-1 sm:grid-cols-3 border border-white/15 bg-[#111111] mb-6 divide-y sm:divide-y-0 sm:divide-x divide-white/10">
          {(['admin', 'member', 'trainer'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => {
                setSelectedPortal(tab);
                clearAuthError();
                setStatusMessage('');
              }}
              className={`min-h-[48px] py-3.5 text-xs font-semibold uppercase tracking-wider transition-colors ${
                selectedPortal === tab
                  ? 'bg-[#E50920] text-white'
                  : 'text-[#C7C7C7] hover:text-white hover:bg-white/5'
              }`}
            >
              {tab === 'admin' ? 'Admin Login' : tab === 'member' ? 'Member Login' : 'Trainer Login'}
            </button>
          ))}
        </div>

        <div className="bg-[#111111] border border-white/15 p-6 sm:p-8 space-y-6">
          <div className="flex items-start gap-4 border-b border-white/10 pb-6">
            {currentMeta.icon}
            <div>
              <h2 className="font-display text-2xl uppercase text-white">{currentMeta.title}</h2>
              <p className="text-sm text-[#C7C7C7] mt-1">{currentMeta.subtitle}</p>
            </div>
          </div>

          {authError && (
            <p className="text-xs text-[#E50920] bg-[#E50920]/10 border border-[#E50920]/40 p-3 leading-relaxed">
              {authError}
            </p>
          )}

          {statusMessage && (
            <div className="text-xs text-white bg-[#080808] border border-white/25 p-3 flex items-start gap-2 leading-relaxed">
              <CheckCircle2 className="w-4 h-4 text-[#E50920] shrink-0 mt-0.5" />
              <span>{statusMessage}</span>
            </div>
          )}

          {user ? (
            <div className="space-y-5">
              <div className="bg-[#080808] border border-white/10 p-5 space-y-2 text-sm">
                <p className="text-[#C7C7C7]">
                  Signed in as <span className="text-white font-semibold">{user.email}</span>
                </p>
                <p className="text-[#C7C7C7]">
                  Email Verification:{' '}
                  <span className={user.emailVerified ? 'text-white font-semibold' : 'text-[#E50920] font-semibold'}>
                    {user.emailVerified ? 'Verified' : 'Pending Verification'}
                  </span>
                </p>
                <p className="text-[#C7C7C7]">
                  Verified Role:{' '}
                  <span className="text-[#E50920] font-semibold uppercase">{role || 'member'}</span>
                </p>
              </div>

              {!user.emailVerified && (
                <div className="bg-[#E50920]/10 border border-[#E50920]/40 p-4 space-y-3">
                  <p className="text-xs text-white leading-relaxed">
                    Security rules require email verification before accessing Admin, Trainer, or Member records.
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={handleResendVerification}
                      className="min-h-[44px] px-4 py-2 bg-[#E50920] hover:bg-[#A80016] text-white text-xs font-semibold uppercase tracking-wider inline-flex items-center gap-2"
                    >
                      <Mail className="w-3.5 h-3.5" />
                      <span>Resend Verification Email</span>
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={handleRefreshVerification}
                      className="min-h-[44px] px-4 py-2 border border-white/25 hover:border-white text-white text-xs font-semibold uppercase tracking-wider inline-flex items-center gap-2"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>Refresh Status</span>
                    </button>
                  </div>
                </div>
              )}

              {selectedPortal === 'admin' && user.emailVerified && !isAdmin && (
                <p className="text-xs text-[#E50920] bg-[#E50920]/10 border border-[#E50920]/40 p-3">
                  Your current account does not hold Administrator privileges. Contact the gym owner to
                  authorize your account in Admin Security Settings.
                </p>
              )}

              {selectedPortal === 'trainer' && user.emailVerified && !isTrainer && (
                <p className="text-xs text-[#E50920] bg-[#E50920]/10 border border-[#E50920]/40 p-3">
                  Your current account is set to Member. Ask an Administrator to assign your account
                  the Trainer role in Trainer &amp; Role Management.
                </p>
              )}

              <div className="flex flex-col sm:flex-row flex-wrap gap-3">
                {selectedPortal === 'admin' && isAdmin && (
                  <button
                    type="button"
                    onClick={() => navigate('admin')}
                    className="flex-1 min-h-[48px] py-3 bg-[#E50920] hover:bg-[#A80016] text-white text-xs font-semibold uppercase tracking-wider"
                  >
                    Open Admin Panel
                  </button>
                )}
                {selectedPortal === 'trainer' && isTrainer && (
                  <button
                    type="button"
                    onClick={() => navigate('trainer-portal')}
                    className="flex-1 min-h-[48px] py-3 bg-[#E50920] hover:bg-[#A80016] text-white text-xs font-semibold uppercase tracking-wider"
                  >
                    Open Trainer Dashboard
                  </button>
                )}
                {selectedPortal === 'member' && user.emailVerified && (
                  <button
                    type="button"
                    onClick={() => navigate('student-zone')}
                    className="flex-1 min-h-[48px] py-3 bg-[#E50920] hover:bg-[#A80016] text-white text-xs font-semibold uppercase tracking-wider"
                  >
                    Open Student / Member Zone
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => logout()}
                  className="min-h-[48px] px-5 py-3 border border-white/25 hover:border-white text-white text-xs font-semibold uppercase tracking-wider"
                >
                  Sign Out
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <p className="text-sm text-[#C7C7C7] leading-relaxed">{currentMeta.accessNote}</p>

              {/* Auth Mode Toggle */}
              <div className="flex items-center gap-2 border-b border-white/10 pb-3 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('signin');
                    clearAuthError();
                    setStatusMessage('');
                  }}
                  className={`min-h-[40px] px-3 py-1.5 font-semibold uppercase tracking-wider border ${
                    authMode === 'signin'
                      ? 'bg-[#E50920] border-[#E50920] text-white'
                      : 'border-white/15 text-[#C7C7C7] hover:text-white'
                  }`}
                >
                  Email Sign In
                </button>
                {selectedPortal === 'member' && (
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode('register');
                      clearAuthError();
                      setStatusMessage('');
                    }}
                    className={`min-h-[40px] px-3 py-1.5 font-semibold uppercase tracking-wider border ${
                      authMode === 'register'
                        ? 'bg-[#E50920] border-[#E50920] text-white'
                        : 'border-white/15 text-[#C7C7C7] hover:text-white'
                    }`}
                  >
                    Create Account
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('reset');
                    clearAuthError();
                    setStatusMessage('');
                  }}
                  className={`min-h-[40px] px-3 py-1.5 font-semibold uppercase tracking-wider border ${
                    authMode === 'reset'
                      ? 'bg-[#E50920] border-[#E50920] text-white'
                      : 'border-white/15 text-[#C7C7C7] hover:text-white'
                  }`}
                >
                  Forgot Password
                </button>
              </div>

              <form onSubmit={handleEmailSubmit} className="space-y-4">
                {authMode === 'register' && (
                  <div>
                    <label className="block text-xs uppercase text-[#C7C7C7] mb-1.5">
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      value={nameInput}
                      onChange={(e) => setNameInput(e.target.value)}
                      placeholder="Enter your full name"
                      className="w-full bg-[#080808] border border-white/15 px-3.5 py-2.5 text-sm text-white focus:border-[#E50920] focus:outline-none"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-xs uppercase text-[#C7C7C7] mb-1.5">
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full bg-[#080808] border border-white/15 px-3.5 py-2.5 text-sm text-white focus:border-[#E50920] focus:outline-none"
                  />
                </div>

                {authMode !== 'reset' && (
                  <div>
                    <label className="block text-xs uppercase text-[#C7C7C7] mb-1.5">
                      Password
                    </label>
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={passwordInput}
                      onChange={(e) => setPasswordInput(e.target.value)}
                      placeholder="Enter password (min 6 characters)"
                      className="w-full bg-[#080808] border border-white/15 px-3.5 py-2.5 text-sm text-white focus:border-[#E50920] focus:outline-none"
                    />
                  </div>
                )}

                <button
                  type="submit"
                  disabled={busy}
                  className="w-full min-h-[48px] py-3 bg-[#E50920] hover:bg-[#A80016] disabled:opacity-60 text-white text-xs font-semibold uppercase tracking-wider transition-colors"
                >
                  {busy
                    ? 'Processing...'
                    : authMode === 'signin'
                    ? `Sign In to ${selectedPortal.toUpperCase()} Portal`
                    : authMode === 'register'
                    ? 'Register & Send Verification Email'
                    : 'Send Password Reset Email'}
                </button>
              </form>

              <div className="relative flex items-center py-1">
                <div className="flex-grow border-t border-white/10" />
                <span className="px-3 text-[11px] uppercase tracking-widest text-[#C7C7C7]">OR</span>
                <div className="flex-grow border-t border-white/10" />
              </div>

              <button
                type="button"
                disabled={busy}
                onClick={handleGoogleSignIn}
                className="w-full min-h-[48px] py-3.5 bg-[#080808] hover:bg-white/5 border border-white/25 hover:border-white disabled:opacity-60 text-white text-xs font-semibold uppercase tracking-wider inline-flex items-center justify-center gap-2 transition-colors"
              >
                <KeyRound className="w-4 h-4 text-[#E50920] shrink-0" />
                <span>
                  {busy ? 'Authenticating...' : `Continue with Google (${selectedPortal.toUpperCase()})`}
                </span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
