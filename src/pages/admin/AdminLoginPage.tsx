import React, { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { doc, getDoc } from 'firebase/firestore';
import { AlertTriangle, Loader2, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { db } from '../../lib/firebase';

export function AdminLoginPage() {
  const { user, isAdmin, loading: authLoading, signInWithEmail, signInWithGoogle, sendResetEmail, logout } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [resetMode, setResetMode] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  if (!authLoading && user && isAdmin) {
    return <Navigate to="/admin" replace />;
  }

  const verifyAfterAuth = async (token: string) => {
    const res = await fetch('/api/auth/verify-admin', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = (await res.json()) as {
      authorized?: boolean;
      uid?: string;
      emailVerified?: boolean;
    };
    if (data.authorized) {
      navigate('/admin');
      return;
    }
    if (data.uid && data.emailVerified) {
      const adminDoc = await getDoc(doc(db, 'admins', data.uid));
      if (adminDoc.exists()) {
        navigate('/admin');
        return;
      }
    }
    setError('This account is authenticated but does not hold verified administrator privileges.');
  };

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfo('');
    setSubmitting(true);
    try {
      if (resetMode) {
        await sendResetEmail(email.trim());
        setInfo('Password reset link sent if this administrator account exists.');
        setResetMode(false);
      } else {
        const loggedIn = await signInWithEmail(email.trim(), password);
        const token = await loggedIn.getIdToken();
        await verifyAfterAuth(token);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Admin authentication failed.';
      if (msg.includes('auth/operation-not-allowed')) {
        setError(
          'Email/Password sign-in is not yet enabled in Firebase Console. Sign in with your verified Google administrator account below or enable Email/Password in Firebase Console.'
        );
      } else {
        setError(msg);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleAdmin = async () => {
    setError('');
    setInfo('');
    setSubmitting(true);
    try {
      const loggedIn = await signInWithGoogle();
      const token = await loggedIn.getIdToken();
      await verifyAfterAuth(token);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Google Admin sign-in failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      dir="ltr"
      lang="en"
      data-admin-console="true"
      className="min-h-screen bg-[#173F32] text-[#EDE6D6] flex items-center justify-center p-4"
    >
      <div className="max-w-md w-full bg-[#F3ECE0] text-[#173F32] border border-[#D3C7AE] rounded-2xl p-7 sm:p-8 space-y-6">
        <div className="space-y-2">
          <div className="w-11 h-11 rounded-xl bg-[#173F32] text-[#EDE6D6] flex items-center justify-center">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h1 className="font-display text-2xl font-bold">Zarkhez Studio Access</h1>
          <p className="text-xs text-[#245746]">
            Restricted console. Authorized credentials required.
          </p>
        </div>

        {user && !isAdmin && (
          <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-300 text-amber-950 text-xs space-y-2">
            <p>
              This signed-in account is not authorized to access this console.
            </p>
            <button type="button" onClick={logout} className="underline font-semibold">
              Sign out and switch account
            </button>
          </div>
        )}

        {error && (
          <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-900 text-xs flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {info && (
          <div className="p-3.5 rounded-xl bg-[#173F32]/10 text-[#173F32] text-xs">
            {info}
          </div>
        )}

        <form onSubmit={handleEmailLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold mb-1.5">Authorized Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter authorized email"
              autoComplete="off"
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-sm"
            />
          </div>

          {!resetMode && (
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-semibold">Password</label>
                <button
                  type="button"
                  onClick={() => setResetMode(true)}
                  className="text-xs text-[#245746] hover:underline"
                >
                  Forgot password?
                </button>
              </div>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-sm"
              />
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 rounded-lg bg-[#173F32] text-[#EDE6D6] text-sm font-semibold hover:bg-[#0F2B22] disabled:opacity-50 inline-flex items-center justify-center gap-2"
          >
            {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
            {resetMode ? 'Send Password Reset Email' : 'Sign In to Admin Dashboard'}
          </button>

          {resetMode && (
            <button
              type="button"
              onClick={() => setResetMode(false)}
              className="w-full text-xs text-center text-[#245746] hover:underline"
            >
              Back to Admin Login
            </button>
          )}
        </form>

        <div className="relative flex items-center py-1">
          <div className="flex-grow border-t border-[#D3C7AE]" />
          <span className="shrink mx-3 text-xs text-[#245746]">OR</span>
          <div className="flex-grow border-t border-[#D3C7AE]" />
        </div>

          <button
            type="button"
            onClick={handleGoogleAdmin}
            disabled={submitting}
            className="w-full py-2.5 rounded-lg border border-[#173F32] text-[#173F32] text-sm font-semibold hover:bg-[#173F32]/5"
          >
            Sign In with Google
          </button>

          <div className="text-center">
            <Link to="/" className="text-xs font-semibold text-[#245746] hover:underline">
              Return to Public Website
            </Link>
          </div>
      </div>
    </div>
  );
}
