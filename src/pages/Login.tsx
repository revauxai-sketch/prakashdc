import { useState } from 'react';
import { useStore } from '@/hooks/useStore';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Modal } from '@/components/ui/Modal';
import { toast } from '@/components/ui/Toast';
import {
  Lock, Mail, AlertCircle, User, Phone, Eye, EyeOff, CheckCircle2, ArrowRight, Shield
} from 'lucide-react';

type View = 'login' | 'signup' | 'forgot';

/* ─── Google icon SVG ─────────────────────────────────── */
function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
    </svg>
  );
}

/* ─── Google Auth Modal (simulated) ────────────────────── */
function GoogleAuthModal({ open, onClose, mode }: { open: boolean; onClose: () => void; mode: 'login' | 'signup' }) {
  const s = useStore();
  const isFirstUser = s.users.length === 0;
  const [step, setStep] = useState<'email' | 'loading' | 'role'>('email');
  const [gEmail, setGEmail] = useState('');
  const [gName, setGName] = useState('');
  const [gRole, setGRole] = useState<'super_admin' | 'dentist' | 'receptionist'>(isFirstUser ? 'super_admin' : 'receptionist');
  const [error, setError] = useState('');

  const handleEmailNext = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!gEmail.trim()) { setError('Please enter your email.'); return; }

    // Auto generate name from email
    const namePart = gEmail.split('@')[0].replace(/[._-]/g, ' ');
    setGName(namePart.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' '));

    // Check if existing user
    const existing = s.users.find(u => u.email.toLowerCase() === gEmail.toLowerCase().trim());
    if (existing) {
      // Direct login
      setStep('loading');
      setTimeout(() => {
        const result = s.googleAuth({ name: existing.name, email: gEmail.trim() }, gRole);
        if (!result.ok) { setError(result.error || 'Sign in failed.'); setStep('email'); return; }
        toast.success('Signed in with Google', `Welcome back, ${existing.name}!`);
        onClose();
      }, 1000);
    } else if (mode === 'login') {
      setError('No account found with this email. Please sign up first.');
    } else {
      // Need to pick role
      if (isFirstUser) {
        setStep('loading');
        setTimeout(() => {
          const result = s.googleAuth({ name: gName, email: gEmail.trim() }, 'super_admin');
          if (!result.ok) { setError(result.error || 'Registration failed.'); setStep('email'); return; }
          toast.success('Account Created', `Welcome, ${gName}! You are the Super Admin.`);
          onClose();
        }, 1000);
      } else {
        setStep('role');
      }
    }
  };

  const handleRoleSubmit = () => {
    setStep('loading');
    setTimeout(() => {
      const result = s.googleAuth({ name: gName, email: gEmail.trim() }, gRole);
      if (!result.ok) { setError(result.error || 'Registration failed.'); setStep('role'); return; }
      toast.success('Account Created', `Welcome to DentaFlow, ${gName}!`);
      onClose();
    }, 1000);
  };

  const resetModal = () => {
    setStep('email');
    setGEmail('');
    setGName('');
    setError('');
    setGRole(isFirstUser ? 'super_admin' : 'receptionist');
  };

  return (
    <Modal
      open={open}
      onClose={() => { resetModal(); onClose(); }}
      title={mode === 'login' ? 'Sign in with Google' : 'Sign up with Google'}
      size="sm"
    >
      {step === 'email' && (
        <form onSubmit={handleEmailNext} className="space-y-4">
          <div className="flex justify-center mb-2">
            <div className="w-16 h-16 rounded-full bg-surface-100 dark:bg-surface-700 flex items-center justify-center">
              <GoogleIcon />
            </div>
          </div>
          <p className="text-center text-sm text-surface-500 dark:text-surface-400 mb-4">
            {mode === 'login'
              ? 'Enter your Google email to sign in'
              : 'Enter your Google email to create an account'}
          </p>
          {error && (
            <div className="flex items-start gap-2 p-3 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 rounded-xl text-sm">
              <AlertCircle size={16} className="mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}
          <Input
            label="Google Email"
            type="email"
            placeholder="you@gmail.com"
            value={gEmail}
            onChange={e => setGEmail(e.target.value)}
            icon={<Mail size={18} />}
            required
          />
          <Button type="submit" className="w-full" size="lg">
            Continue
            <ArrowRight size={18} />
          </Button>
        </form>
      )}

      {step === 'role' && (
        <div className="space-y-4">
          <div className="flex justify-center mb-2">
            <div className="w-14 h-14 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center text-primary-700 dark:text-primary-400 font-bold text-xl">
              {gName.charAt(0)}
            </div>
          </div>
          <div className="text-center mb-4">
            <p className="font-medium text-surface-900 dark:text-white">{gName}</p>
            <p className="text-sm text-surface-500">{gEmail}</p>
          </div>
          <Select
            label="Select your role"
            value={gRole}
            onChange={e => setGRole(e.target.value as typeof gRole)}
            options={[
              { value: 'receptionist', label: 'Receptionist' },
              { value: 'dentist', label: 'Dentist' },
              { value: 'super_admin', label: 'Super Admin' },
            ]}
          />
          <Button className="w-full" size="lg" onClick={handleRoleSubmit}>
            Create Account
          </Button>
          <button onClick={() => setStep('email')} className="w-full text-center text-sm text-surface-500 hover:text-surface-700 dark:hover:text-surface-300">
            ← Back
          </button>
        </div>
      )}

      {step === 'loading' && (
        <div className="py-10 text-center">
          <div className="w-12 h-12 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-surface-600 dark:text-surface-400">Signing you in...</p>
        </div>
      )}
    </Modal>
  );
}

/* ─── Divider ──────────────────────────────────────────── */
function OrDivider() {
  return (
    <div className="relative my-6">
      <div className="absolute inset-0 flex items-center">
        <div className="w-full border-t border-surface-200 dark:border-surface-700" />
      </div>
      <div className="relative flex justify-center text-sm">
        <span className="bg-white dark:bg-surface-800 px-4 text-surface-400">or</span>
      </div>
    </div>
  );
}

/* ─── Google Button ────────────────────────────────────── */
function GoogleButton({ onClick, label }: { onClick: () => void; label: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full flex items-center justify-center gap-3 px-4 py-2.5 rounded-xl border-2 border-surface-200 dark:border-surface-600 bg-white dark:bg-surface-800 hover:bg-surface-50 dark:hover:bg-surface-700 transition-all duration-200 text-sm font-medium text-surface-700 dark:text-surface-300"
    >
      <GoogleIcon />
      {label}
    </button>
  );
}

/* ─── Main Page ────────────────────────────────────────── */
export function LoginPage() {
  const s = useStore();
  const [view, setView] = useState<View>(s.users.length === 0 ? 'signup' : 'login');

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-primary-100 dark:from-surface-950 dark:via-surface-900 dark:to-surface-800 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-500 to-primary-700 mb-4 shadow-lg shadow-primary-500/30">
            <span className="text-white font-bold text-3xl">D</span>
          </div>
          <h1 className="text-3xl font-bold text-surface-900 dark:text-white">DentaFlow</h1>
          <p className="text-surface-500 dark:text-surface-400 mt-1">Dental Clinic Management System</p>
        </div>

        {/* Card */}
        <div className="bg-white dark:bg-surface-800 rounded-2xl shadow-xl border border-surface-200 dark:border-surface-700 overflow-hidden">
          {view === 'login' && <LoginForm onSwitch={setView} />}
          {view === 'signup' && <SignupForm onSwitch={setView} />}
          {view === 'forgot' && <ForgotPasswordForm onSwitch={setView} />}
        </div>

        <p className="text-center text-xs text-surface-400 mt-6">
          © 2025 DentaFlow. All rights reserved.
        </p>
      </div>
    </div>
  );
}

/* ─── Login Form ────────────────────────────────────── */
function LoginForm({ onSwitch }: { onSwitch: (v: View) => void }) {
  const s = useStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [googleModal, setGoogleModal] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setError('Please fill in all fields.');
      return;
    }
    setLoading(true);
    setError('');
    setTimeout(() => {
      const result = s.login(email.trim(), password);
      if (!result.ok) setError(result.error || 'Login failed.');
      setLoading(false);
    }, 600);
  };

  return (
    <div className="p-8">
      <h2 className="text-xl font-semibold text-surface-900 dark:text-white mb-1">Welcome back</h2>
      <p className="text-sm text-surface-500 dark:text-surface-400 mb-6">Sign in to your account to continue</p>

      {error && (
        <div className="flex items-start gap-2.5 p-3.5 mb-5 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 rounded-xl text-sm">
          <AlertCircle size={16} className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Google Sign In */}
      <GoogleButton onClick={() => setGoogleModal(true)} label="Sign in with Google" />
      <OrDivider />

      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Email Address"
          type="email"
          placeholder="you@example.com"
          value={email}
          onChange={e => setEmail(e.target.value)}
          icon={<Mail size={18} />}
          required
        />
        <div className="relative">
          <Input
            label="Password"
            type={showPw ? 'text' : 'password'}
            placeholder="Enter your password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            icon={<Lock size={18} />}
            required
          />
          <button
            type="button"
            onClick={() => setShowPw(!showPw)}
            className="absolute right-3 top-[38px] text-surface-400 hover:text-surface-600 dark:hover:text-surface-300 transition-colors"
          >
            {showPw ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>

        <div className="flex items-center justify-between">
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" className="rounded border-surface-300 text-primary-600 focus:ring-primary-500" />
            <span className="text-sm text-surface-600 dark:text-surface-400">Remember me</span>
          </label>
          <button
            type="button"
            onClick={() => onSwitch('forgot')}
            className="text-sm text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 font-medium"
          >
            Forgot password?
          </button>
        </div>

        <Button type="submit" className="w-full" size="lg" loading={loading}>
          Sign In
          <ArrowRight size={18} />
        </Button>
      </form>

      <div className="mt-6 pt-6 border-t border-surface-200 dark:border-surface-700 text-center">
        <p className="text-sm text-surface-500 dark:text-surface-400">
          Don't have an account?{' '}
          <button
            onClick={() => onSwitch('signup')}
            className="text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 font-semibold"
          >
            Create Account
          </button>
        </p>
      </div>

      <GoogleAuthModal open={googleModal} onClose={() => setGoogleModal(false)} mode="login" />
    </div>
  );
}

/* ─── Signup Form ───────────────────────────────────── */
function SignupForm({ onSwitch }: { onSwitch: (v: View) => void }) {
  const s = useStore();
  const isFirstUser = s.users.length === 0;
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [role, setRole] = useState<'super_admin' | 'dentist' | 'receptionist'>(isFirstUser ? 'super_admin' : 'receptionist');
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [googleModal, setGoogleModal] = useState(false);

  const pwStrength = (() => {
    if (password.length === 0) return { score: 0, label: '', color: '' };
    let score = 0;
    if (password.length >= 6) score++;
    if (password.length >= 8) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;
    if (score <= 1) return { score: 1, label: 'Weak', color: 'bg-red-500' };
    if (score <= 3) return { score: 2, label: 'Medium', color: 'bg-amber-500' };
    return { score: 3, label: 'Strong', color: 'bg-emerald-500' };
  })();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!name.trim() || !email.trim() || !password) {
      setError('Please fill in all required fields.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }
    if (password !== confirmPw) {
      setError('Passwords do not match.');
      return;
    }
    setLoading(true);
    setTimeout(() => {
      const assignedRole = isFirstUser ? 'super_admin' : role;
      const result = s.register({
        name: name.trim(),
        email: email.trim(),
        password,
        phone: phone.trim() || undefined,
        role: assignedRole,
      });
      if (!result.ok) setError(result.error || 'Registration failed.');
      setLoading(false);
    }, 800);
  };

  return (
    <div className="p-8">
      {isFirstUser ? (
        <>
          <h2 className="text-xl font-semibold text-surface-900 dark:text-white mb-1">Welcome to DentaFlow!</h2>
          <p className="text-sm text-surface-500 dark:text-surface-400 mb-6">Create your Super Admin account to get started</p>
          <div className="flex items-center gap-2 p-3 mb-5 bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-400 rounded-xl text-sm">
            <Shield size={16} className="shrink-0" />
            <span>This will be the Super Admin account with full access.</span>
          </div>
        </>
      ) : (
        <>
          <h2 className="text-xl font-semibold text-surface-900 dark:text-white mb-1">Create Account</h2>
          <p className="text-sm text-surface-500 dark:text-surface-400 mb-6">Get started with DentaFlow today</p>
        </>
      )}

      {error && (
        <div className="flex items-start gap-2.5 p-3.5 mb-5 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 rounded-xl text-sm">
          <AlertCircle size={16} className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Google Sign Up */}
      <GoogleButton
        onClick={() => setGoogleModal(true)}
        label={isFirstUser ? 'Set up with Google' : 'Sign up with Google'}
      />
      <OrDivider />

      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Full Name *"
          placeholder="Dr. John Smith"
          value={name}
          onChange={e => setName(e.target.value)}
          icon={<User size={18} />}
          required
        />
        <Input
          label="Email Address *"
          type="email"
          placeholder="you@example.com"
          value={email}
          onChange={e => setEmail(e.target.value)}
          icon={<Mail size={18} />}
          required
        />
        <Input
          label="Phone Number"
          type="tel"
          placeholder="+91 98765 43210"
          value={phone}
          onChange={e => setPhone(e.target.value)}
          icon={<Phone size={18} />}
        />

        {!isFirstUser && (
          <Select
            label="Role *"
            value={role}
            onChange={e => setRole(e.target.value as typeof role)}
            options={[
              { value: 'receptionist', label: 'Receptionist' },
              { value: 'dentist', label: 'Dentist' },
              { value: 'super_admin', label: 'Super Admin' },
            ]}
          />
        )}

        <div className="relative">
          <Input
            label="Password *"
            type={showPw ? 'text' : 'password'}
            placeholder="Min. 6 characters"
            value={password}
            onChange={e => setPassword(e.target.value)}
            icon={<Lock size={18} />}
            required
          />
          <button
            type="button"
            onClick={() => setShowPw(!showPw)}
            className="absolute right-3 top-[38px] text-surface-400 hover:text-surface-600 dark:hover:text-surface-300 transition-colors"
          >
            {showPw ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>

        {password.length > 0 && (
          <div className="space-y-1.5">
            <div className="flex gap-1">
              {[1, 2, 3].map(i => (
                <div
                  key={i}
                  className={`h-1.5 flex-1 rounded-full transition-colors ${
                    i <= pwStrength.score ? pwStrength.color : 'bg-surface-200 dark:bg-surface-700'
                  }`}
                />
              ))}
            </div>
            <p className={`text-xs font-medium ${
              pwStrength.score <= 1 ? 'text-red-500' : pwStrength.score <= 2 ? 'text-amber-500' : 'text-emerald-500'
            }`}>
              {pwStrength.label}
            </p>
          </div>
        )}

        <Input
          label="Confirm Password *"
          type="password"
          placeholder="Re-enter your password"
          value={confirmPw}
          onChange={e => setConfirmPw(e.target.value)}
          icon={<Lock size={18} />}
          required
          error={confirmPw && password !== confirmPw ? 'Passwords do not match' : undefined}
        />

        <Button type="submit" className="w-full" size="lg" loading={loading}>
          Create Account
          <ArrowRight size={18} />
        </Button>
      </form>

      {!isFirstUser && (
        <div className="mt-6 pt-6 border-t border-surface-200 dark:border-surface-700 text-center">
          <p className="text-sm text-surface-500 dark:text-surface-400">
            Already have an account?{' '}
            <button
              onClick={() => onSwitch('login')}
              className="text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 font-semibold"
            >
              Sign In
            </button>
          </p>
        </div>
      )}

      <GoogleAuthModal open={googleModal} onClose={() => setGoogleModal(false)} mode="signup" />
    </div>
  );
}

/* ─── Forgot Password Form ──────────────────────────── */
function ForgotPasswordForm({ onSwitch }: { onSwitch: (v: View) => void }) {
  const s = useStore();
  const [email, setEmail] = useState('');
  const [newPw, setNewPw] = useState('');
  const [step, setStep] = useState<'email' | 'reset' | 'done'>('email');
  const [error, setError] = useState('');
  const [foundUser, setFoundUser] = useState<string | null>(null);

  const handleLookup = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const user = s.users.find(u => u.email.toLowerCase() === email.toLowerCase().trim());
    if (!user) {
      setError('No account found with this email address.');
      return;
    }
    if (!user.password) {
      setError('This account uses Google sign-in. Please use "Sign in with Google" instead.');
      return;
    }
    setFoundUser(user.id);
    setStep('reset');
  };

  const handleReset = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (newPw.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }
    if (foundUser) {
      s.updateUser(foundUser, { password: newPw });
      setStep('done');
    }
  };

  return (
    <div className="p-8">
      {step === 'email' && (
        <>
          <h2 className="text-xl font-semibold text-surface-900 dark:text-white mb-1">Forgot Password?</h2>
          <p className="text-sm text-surface-500 dark:text-surface-400 mb-6">
            Enter your email and we'll help you reset your password.
          </p>
          {error && (
            <div className="flex items-start gap-2.5 p-3.5 mb-5 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 rounded-xl text-sm">
              <AlertCircle size={16} className="mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}
          <form onSubmit={handleLookup} className="space-y-4">
            <Input
              label="Email Address"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
              icon={<Mail size={18} />}
              required
            />
            <Button type="submit" className="w-full" size="lg">
              Continue
              <ArrowRight size={18} />
            </Button>
          </form>
        </>
      )}

      {step === 'reset' && (
        <>
          <h2 className="text-xl font-semibold text-surface-900 dark:text-white mb-1">Reset Password</h2>
          <p className="text-sm text-surface-500 dark:text-surface-400 mb-6">
            Enter your new password below.
          </p>
          {error && (
            <div className="flex items-start gap-2.5 p-3.5 mb-5 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 rounded-xl text-sm">
              <AlertCircle size={16} className="mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}
          <form onSubmit={handleReset} className="space-y-4">
            <Input
              label="New Password"
              type="password"
              placeholder="Min. 6 characters"
              value={newPw}
              onChange={e => setNewPw(e.target.value)}
              icon={<Lock size={18} />}
              required
            />
            <Button type="submit" className="w-full" size="lg">
              Reset Password
            </Button>
          </form>
        </>
      )}

      {step === 'done' && (
        <div className="text-center py-4">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-emerald-100 dark:bg-emerald-900/30 mb-4">
            <CheckCircle2 size={28} className="text-emerald-600 dark:text-emerald-400" />
          </div>
          <h2 className="text-xl font-semibold text-surface-900 dark:text-white mb-2">Password Reset!</h2>
          <p className="text-sm text-surface-500 dark:text-surface-400 mb-6">
            Your password has been updated successfully.
          </p>
          <Button className="w-full" size="lg" onClick={() => onSwitch('login')}>
            Back to Sign In
          </Button>
        </div>
      )}

      {step !== 'done' && (
        <div className="mt-6 pt-6 border-t border-surface-200 dark:border-surface-700 text-center">
          <p className="text-sm text-surface-500 dark:text-surface-400">
            Remember your password?{' '}
            <button
              onClick={() => onSwitch('login')}
              className="text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 font-semibold"
            >
              Sign In
            </button>
          </p>
        </div>
      )}
    </div>
  );
}
