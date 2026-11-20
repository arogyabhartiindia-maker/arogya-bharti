import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, Stethoscope, AlertCircle, CheckCircle2, ArrowRight } from 'lucide-react';
import { Button } from '../components/Button';
import { useAuth } from '../hooks/useAuth';
import { useLanguage } from '../hooks/useLanguage';

export function DoctorLoginPage() {
  const { t } = useLanguage();
  const { loginWithEmail, resetPassword } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [infoMessage, setInfoMessage] = useState('');
  const [showForgot, setShowForgot] = useState(false);
  const [resettingEmail, setResettingEmail] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setInfoMessage('');
    setIsSubmitting(true);

    try {
      if (!email.trim()) {
        throw new Error('Please enter your email address.');
      }
      if (!password) {
        throw new Error('Please enter your password.');
      }

      const res = await loginWithEmail(email, password);
      const user = res?.user;
      const doctor = res?.doctor;

      if (user?.isAdmin || user?.role === 'admin' || user?.role === 'superadmin') {
        navigate('/admin');
      } else if (doctor && doctor.id) {
        navigate(`/doctors/${doctor.id}`);
      } else {
        navigate('/');
      }
    } catch (err) {
      setErrorMessage(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleForgotPassword = async () => {
    if (!email.trim()) {
      setErrorMessage('Please enter your email address above to receive the password reset link.');
      return;
    }
    setErrorMessage('');
    setInfoMessage('');
    setResettingEmail(true);

    try {
      await resetPassword(email);
      setInfoMessage(`A password reset link has been dispatched to ${email.trim()}.`);
      setShowForgot(false);
    } catch (err) {
      if (err.code === 'auth/user-not-found') {
        setErrorMessage('No registered account was found with this email address.');
      } else if (err.code === 'auth/invalid-email') {
        setErrorMessage('Invalid email format. Please provide a valid email.');
      } else {
        setErrorMessage(err.message || 'Failed to send password reset email.');
      }
    } finally {
      setResettingEmail(false);
    }
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8 animate-in fade-in-50 zoom-in-95 duration-200">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-[#d9f0eb] text-[#159a87] shadow-inner mb-2">
            <Stethoscope className="w-7 h-7" />
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-[#123b5d] tracking-tight">
            {t('doctorLoginTitle')}
          </h2>
          <p className="text-xs sm:text-sm text-[#607586]">
            {t('doctorLoginSubtitle')}
          </p>
        </div>

        {/* Card */}
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-[#dce8ec] shadow-xl space-y-6">
          {/* Error Banner */}
          {errorMessage && (
            <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs sm:text-sm flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-600 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Info Banner */}
          {infoMessage && (
            <div className="p-3.5 rounded-2xl bg-[#eef8f6] border border-[#b2e2d7] text-[#087865] text-xs sm:text-sm flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-[#159a87] mt-0.5" />
              <span>{infoMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email Field */}
            <div>
              <label className="block text-xs font-bold text-[#123b5d] mb-1.5">
                {t('emailLabel')}
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#607586] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="doctor@example.com"
                  className="w-full pl-10 pr-3.5 py-2.5 text-xs sm:text-sm bg-white border border-[#dce8ec] rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#159a87]/30 focus:border-[#159a87]"
                />
              </div>
            </div>

            {/* Password Field */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-bold text-[#123b5d]">
                  {t('passwordLabel')}
                </label>
                <button
                  type="button"
                  onClick={() => setShowForgot(!showForgot)}
                  className="text-[11px] font-semibold text-[#159a87] hover:underline cursor-pointer"
                >
                  {t('forgotPassword')}
                </button>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#607586] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-10 py-2.5 text-xs sm:text-sm bg-white border border-[#dce8ec] rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#159a87]/30 focus:border-[#159a87]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#607586] hover:text-[#123b5d] p-1 cursor-pointer"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Forgot password quick action button */}
            {showForgot && (
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                <p className="text-[11px] text-[#607586]">
                  {t('forgotPasswordDesc')}
                </p>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="w-full justify-center"
                  disabled={resettingEmail}
                  onClick={handleForgotPassword}
                >
                  {resettingEmail ? t('sendingResetLink') : t('sendResetLink')}
                </Button>
              </div>
            )}

            {/* Submit Button */}
            <div className="pt-2">
              <Button
                type="submit"
                variant="primary"
                size="md"
                className="w-full justify-center py-3 text-sm font-bold shadow-md"
                disabled={isSubmitting}
              >
                {isSubmitting ? t('signingIn') : t('loginButton')}
              </Button>
            </div>
          </form>

          {/* Switch to Register */}
          <div className="pt-4 border-t border-[#dce8ec] text-center space-y-2">
            <p className="text-xs text-[#607586]">
              {t('dontHaveAccount')}
            </p>
            <Link
              to="/register-doctor"
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#159a87] hover:underline"
            >
              <span>{t('registerDoctorNow')}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
