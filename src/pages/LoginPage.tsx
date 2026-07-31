import { useState, useRef, type FormEvent } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';

function validateEmail(email: string): string | undefined {
  if (!email) return 'Email is required';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return 'Enter a valid email address';
}

function validatePassword(password: string): string | undefined {
  if (!password) return 'Password is required';
  if (password.length < 6) return 'Password must be at least 6 characters';
}

export default function LoginPage() {
  const { login } = useAuth();
  const { toast } = useToast();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [touched, setTouched] = useState({ email: false, password: false });
  const [formError, setFormError] = useState<string | null>(null);

  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);

  const emailError = touched.email ? validateEmail(email) : undefined;
  const passwordError = touched.password ? validatePassword(password) : undefined;
  const isFormValid = !validateEmail(email) && !validatePassword(password);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setTouched({ email: true, password: true });
    setFormError(null);

    if (!isFormValid) return;

    setIsSubmitting(true);
    try {
      await login(email, password, remember);
      toast('Welcome back! Redirecting to dashboard…', 'success');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'An unexpected error occurred.';
      setFormError(message);
      toast(message, 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex" style={{ fontFamily: "'Outfit', sans-serif" }}>
      {/* Left panel — branding */}
      <div className="hidden lg:flex w-[480px] shrink-0 bg-slate-900 flex-col justify-between p-12 relative overflow-hidden">
        {/* Decorative rings */}
        <div className="absolute -bottom-32 -left-32 w-[480px] h-[480px] rounded-full border border-teal-800/40" />
        <div className="absolute -bottom-16 -left-16 w-[320px] h-[320px] rounded-full border border-teal-700/30" />
        <div className="absolute bottom-0 left-0 w-[180px] h-[180px] rounded-full bg-teal-600/10" />

        {/* Logo */}
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-12">
            <div className="w-9 h-9 rounded-xl bg-teal-500 flex items-center justify-center text-xl">🏥</div>
            <div>
              <div className="text-white font-semibold text-sm leading-tight">Mabini RHU</div>
              <div className="text-teal-400 text-[10px] uppercase tracking-widest">Health Information System</div>
            </div>
          </div>

          <h1 className="text-3xl font-bold text-white leading-tight mb-4">
            Smarter queues.<br />Better care.
          </h1>
          <p className="text-slate-400 text-sm leading-relaxed max-w-[280px]">
            The Barangay Mabini Rural Health Unit digital operations platform — for staff, doctors, and administrators.
          </p>
        </div>

        {/* Stat badges */}
        <div className="relative z-10 space-y-3">
          {[
            { label: 'Avg. wait time reduced', value: '38%', icon: '⏱' },
            { label: 'Patients served daily', value: '120+', icon: '👥' },
            { label: 'System uptime', value: '99.8%', icon: '✓' },
          ].map(item => (
            <div key={item.label} className="flex items-center gap-3 bg-slate-800/60 backdrop-blur rounded-xl px-4 py-3">
              <span className="text-lg">{item.icon}</span>
              <div>
                <div className="text-white font-semibold text-sm" style={{ fontFamily: "'JetBrains Mono', monospace" }}>{item.value}</div>
                <div className="text-slate-500 text-xs">{item.label}</div>
              </div>
            </div>
          ))}
          <p className="text-slate-600 text-xs pt-2">
            © 2026 Barangay Mabini Rural Health Unit · DOH Region IV-A
          </p>
        </div>
      </div>

      {/* Right panel — form */}
      <div className="flex-1 flex flex-col items-center justify-center p-6 lg:p-12">
        {/* Mobile logo */}
        <div className="flex lg:hidden items-center gap-2 mb-8">
          <div className="w-8 h-8 rounded-lg bg-teal-500 flex items-center justify-center text-lg">🏥</div>
          <div className="font-semibold text-slate-800 text-sm">Mabini RHU · Health Information System</div>
        </div>

        <div className="w-full max-w-md">
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-slate-900 mb-1.5">Sign in to your account</h2>
            <p className="text-slate-500 text-sm">Enter your credentials to access the RHU dashboard.</p>
          </div>

          {/* Demo credentials */}
          <div className="mb-6 bg-sky-50 border border-sky-200 rounded-xl px-4 py-3">
            <p className="text-xs font-semibold text-sky-700 mb-1.5">Demo credentials</p>
            <div className="space-y-0.5 text-xs text-sky-600 font-mono">
              <div>admin@mabinirhu.gov.ph · Admin@1234</div>
              <div>dr.santos@mabinirhu.gov.ph · Doctor@1234</div>
            </div>
          </div>

          {/* Inline form error */}
          {formError && (
            <div role="alert" className="mb-5 flex items-start gap-2.5 bg-red-50 border border-red-200 rounded-xl px-4 py-3">
              <span className="text-red-500 font-bold text-sm mt-0.5 shrink-0">⚠</span>
              <p className="text-sm text-red-700 font-medium">{formError}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            <Input
              ref={emailRef}
              label="Email address"
              type="email"
              name="email"
              autoComplete="email"
              placeholder="you@mabinirhu.gov.ph"
              value={email}
              onChange={e => setEmail(e.target.value)}
              onBlur={() => setTouched(t => ({ ...t, email: true }))}
              error={emailError}
              disabled={isSubmitting}
              leftAddon={
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              }
            />

            <Input
              ref={passwordRef}
              label="Password"
              type={showPassword ? 'text' : 'password'}
              name="password"
              autoComplete="current-password"
              placeholder="••••••••"
              value={password}
              onChange={e => setPassword(e.target.value)}
              onBlur={() => setTouched(t => ({ ...t, password: true }))}
              error={passwordError}
              disabled={isSubmitting}
              leftAddon={
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              }
              rightAddon={
                <button
                  type="button"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  onClick={() => setShowPassword(p => !p)}
                  className="text-slate-400 hover:text-slate-600 transition-colors p-0.5"
                >
                  {showPassword ? (
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                    </svg>
                  ) : (
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                  )}
                </button>
              }
            />

            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2.5 cursor-pointer group">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={e => setRemember(e.target.checked)}
                  className="w-4 h-4 rounded border-slate-300 text-teal-600 focus:ring-teal-500/30 cursor-pointer"
                />
                <span className="text-sm text-slate-600 group-hover:text-slate-800 transition-colors select-none">Remember me</span>
              </label>
              <button type="button" className="text-sm text-teal-600 hover:text-teal-700 font-medium transition-colors">
                Forgot password?
              </button>
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              loading={isSubmitting}
              fullWidth
              className="mt-2 rounded-xl text-base font-semibold"
            >
              {isSubmitting ? 'Signing in…' : 'Sign in'}
            </Button>
          </form>

          <p className="text-center text-xs text-slate-400 mt-8 leading-relaxed">
            Protected by RHU Security Policy · Unauthorized access is prohibited.<br />
            For access issues, contact your system administrator.
          </p>
        </div>
      </div>
    </div>
  );
}
