import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertTriangle, Loader2, Sprout } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

export function SignUpPage() {
  const { signUpFarmer, signInWithGoogle } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!fullName.trim() || !email.trim() || !phone.trim()) {
      setError('Full name, email, and phone number are required.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      await signUpFarmer({
        fullName: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        password,
      });
      navigate('/dashboard');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to register account.';
      if (msg.includes('auth/operation-not-allowed')) {
        setError(
          'Email/Password sign-up is not yet enabled in Firebase Console (Authentication > Sign-in method). You can enable it there or use Google Sign-In below.'
        );
      } else {
        setError(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setError('');
    setLoading(true);
    try {
      await signInWithGoogle();
      navigate('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Google Sign-In failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-[#EDE6D6] text-[#173F32] py-12 sm:py-16 px-4">
      <div className="max-w-md mx-auto bg-[#F3ECE0] border border-[#D3C7AE] rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="space-y-1.5">
          <div className="w-10 h-10 rounded-lg bg-[#173F32] text-[#EDE6D6] flex items-center justify-center mb-3">
            <Sprout className="w-5 h-5" />
          </div>
          <h1 className="font-display text-2xl font-bold">Farmer Sign Up</h1>
          <p className="text-sm text-[#245746]">
            Create your private ZARAA account to save crops, review AI scans, and submit farming requests.
          </p>
        </div>

        {error && (
          <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-900 text-xs flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold mb-1.5">Full Name *</label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Muhammad Tariq"
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1.5">Email Address *</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="farmer@example.com"
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1.5">Phone Number *</label>
            <input
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+92 300 0000000"
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1.5">Password *</label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1.5">Confirm Password *</label>
            <input
              type="password"
              required
              minLength={6}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-lg bg-[#173F32] text-[#EDE6D6] text-sm font-semibold hover:bg-[#0F2B22] disabled:opacity-50 inline-flex items-center justify-center gap-2"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            Create Farmer Account
          </button>
        </form>

        <div className="relative flex items-center py-1">
          <div className="flex-grow border-t border-[#D3C7AE]" />
          <span className="shrink mx-3 text-xs text-[#245746]">OR</span>
          <div className="flex-grow border-t border-[#D3C7AE]" />
        </div>

        <button
          type="button"
          onClick={handleGoogle}
          disabled={loading}
          className="w-full py-2.5 rounded-lg border border-[#173F32] text-[#173F32] text-sm font-semibold hover:bg-[#173F32]/5"
        >
          Continue with Google
        </button>

        <p className="text-xs text-center text-[#245746]">
          Already registered?{' '}
          <Link to="/login" className="font-semibold text-[#173F32] underline">
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}
