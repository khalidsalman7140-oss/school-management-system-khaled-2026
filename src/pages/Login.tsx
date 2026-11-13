import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth, ADMIN_EMAIL } from '@/hooks/useAuth';
import { SCHOOL_FULL_NAME, DEVELOPER, SCHOOL_FULL_ADDRESS } from '@/constants';

type Step = 'email' | 'otp' | 'admin_password';

const Login: React.FC = () => {
  const navigate = useNavigate();
  const { login, verifyOtp, verifyAdminPassword } = useAuth();

  const [step, setStep] = useState<Step>('email');
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    const { error: err } = await login(email.trim().toLowerCase());
    setLoading(false);
    if (err === 'UNAUTHORIZED') {
      setError('⛔ هذا النظام مخصص لمالك المدرسة فقط. للوصول كطالب استخدم بوابة الطلاب.');
      return;
    }
    if (err) {
      setError('فشل إرسال رمز التحقق. تحقق من البريد الإلكتروني.');
      return;
    }
    setStep('otp');
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    const { error: err, isAdmin } = await verifyOtp(email, otp);
    setLoading(false);
    if (err) { setError('رمز التحقق غير صحيح أو منتهي الصلاحية. حاول مجدداً.'); return; }
    if (isAdmin) setStep('admin_password');
  };

  const handleAdminPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    const ok = await verifyAdminPassword(adminPassword);
    setLoading(false);
    if (!ok) { setError('كلمة سر الإدارة غير صحيحة. حاول مجدداً.'); return; }
    navigate('/dashboard');
  };

  return (
    <div className="min-h-screen flex" dir="rtl">
      {/* Left: Hero Image */}
      <div className="hidden lg:block flex-1 relative overflow-hidden">
        <img
          src="/school-hero.jpg"
          alt="مدرسة الإخلاص عزاب"
          className="absolute inset-0 w-full h-full object-cover"
          onError={e => {
            (e.target as HTMLImageElement).src =
              'https://images.unsplash.com/photo-1580582932707-520aed937b7b?w=1400&q=80&fit=crop';
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-l from-[#0f2744]/90 via-[#0f2744]/50 to-transparent" />
        <div className="absolute inset-0 flex flex-col justify-end p-12">
          <div className="text-white max-w-lg">
            <div className="inline-flex items-center gap-2 bg-amber-400/20 border border-amber-400/40 text-amber-300 px-4 py-2 rounded-full text-sm font-semibold mb-5">
              🇾🇪 اليمن • محافظة الضالع • مديرية قعطبة • قرية عزاب
            </div>
            <h1 className="text-5xl font-black mb-3 leading-tight">{SCHOOL_FULL_NAME}</h1>
            <p className="text-blue-200 text-xl mb-1">نظام الإدارة الذكي المتكامل</p>
            <p className="text-blue-300 text-sm mb-8">إدارة الطلاب • الدرجات • الرسوم • الشهادات • الحضور • المكتبة</p>
            <div className="grid grid-cols-3 gap-3 mb-6">
              {[
                { icon: '👥', label: 'إجمالي الطلاب', value: '+30' },
                { icon: '🎓', label: 'صف دراسي', value: '12' },
                { icon: '📱', label: 'تطبيق ذكي', value: 'PWA' },
              ].map((s, i) => (
                <div key={i} className="bg-white/10 border border-white/20 rounded-xl p-4 text-center backdrop-blur-sm">
                  <div className="text-2xl mb-1">{s.icon}</div>
                  <p className="text-2xl font-black text-amber-400">{s.value}</p>
                  <p className="text-xs text-blue-200">{s.label}</p>
                </div>
              ))}
            </div>
            <div className="bg-white/10 border border-white/20 rounded-xl p-4 backdrop-blur-sm">
              <p className="text-blue-200 text-xs mb-1">📍 العنوان الكامل</p>
              <p className="text-white font-semibold text-sm">{SCHOOL_FULL_ADDRESS}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Right: Login Panel */}
      <div
        className="w-full lg:w-[480px] flex flex-col justify-center min-h-screen"
        style={{ background: 'linear-gradient(160deg, #0f2744 0%, #0d1f3c 60%, #0a1528 100%)' }}
      >
        <div className="flex-1 flex flex-col justify-center p-8 lg:p-12">
          {/* Logo */}
          <div className="text-center mb-8">
            <div className="w-20 h-20 mx-auto rounded-2xl bg-amber-400 flex items-center justify-center text-[#0f2744] font-black text-3xl mb-4 shadow-lg shadow-amber-400/30">
              إ
            </div>
            <h2 className="text-xl font-black text-white">{SCHOOL_FULL_NAME}</h2>
            <p className="text-blue-300 text-sm mt-1">🔐 دخول الإدارة</p>
          </div>

          {/* Step Progress */}
          {step !== 'email' && (
            <div className="flex items-center justify-center gap-2 mb-8">
              {(['email', 'otp', 'admin_password'] as Step[]).map((s, i) => {
                const steps: Step[] = ['email', 'otp', 'admin_password'];
                const idx = steps.indexOf(step);
                return (
                  <React.Fragment key={s}>
                    <div className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold transition-all ${
                      i === idx ? 'bg-amber-400 text-[#0f2744] scale-110 shadow-lg' :
                      i < idx ? 'bg-green-500 text-white' : 'bg-white/10 text-blue-300'
                    }`}>{i < idx ? '✓' : i + 1}</div>
                    {i < 2 && <div className={`h-0.5 w-10 ${i < idx ? 'bg-green-500' : 'bg-white/10'}`} />}
                  </React.Fragment>
                );
              })}
            </div>
          )}

          {/* ──────────────────────────────────────── */}
          {/* Step 1: Email                            */}
          {/* ──────────────────────────────────────── */}
          {step === 'email' && (
            <form onSubmit={handleSendOtp} className="space-y-5">
              <div>
                <h3 className="text-xl font-bold text-white mb-1">👑 تسجيل دخول المالك</h3>
                <p className="text-blue-300 text-sm">مخصص لمالك النظام فقط</p>
              </div>
              <div className="bg-amber-400/10 border border-amber-400/30 rounded-xl p-3">
                <p className="text-amber-300 text-xs font-semibold flex items-center gap-2">
                  <span>🛡️</span>
                  هذا النظام محمي — يُسمح فقط لبريد المالك الرسمي
                </p>
              </div>
              <div>
                <label className="block text-sm font-semibold text-blue-200 mb-2">📧 البريد الإلكتروني</label>
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  className="w-full px-4 py-3.5 bg-white/10 border border-white/20 rounded-xl text-white placeholder-blue-400 focus:outline-none focus:ring-2 focus:ring-amber-400 text-base"
                  placeholder={ADMIN_EMAIL}
                  required
                  dir="ltr"
                  autoFocus
                />
              </div>
              {error && (
                <div className="bg-red-500/20 border border-red-500/40 text-red-300 px-4 py-3 rounded-xl text-sm leading-relaxed">
                  {error}
                </div>
              )}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-4 bg-amber-400 text-[#0f2744] rounded-xl font-black text-base hover:bg-amber-300 transition-all disabled:opacity-60 shadow-lg"
              >
                {loading ? '⏳ جاري الإرسال...' : '📨 إرسال رمز التحقق'}
              </button>
              <div className="text-center space-y-2">
                <a href="/student" className="block text-blue-400 text-sm hover:text-amber-400 transition-colors">
                  🎓 بوابة الطلاب — ادخل برقمك الأكاديمي
                </a>
                <a href="/" className="block text-blue-500 text-xs hover:text-blue-300 transition-colors">
                  🏫 الصفحة الرئيسية للمدرسة
                </a>
              </div>
            </form>
          )}

          {/* ──────────────────────────────────────── */}
          {/* Step 2: OTP                              */}
          {/* ──────────────────────────────────────── */}
          {step === 'otp' && (
            <form onSubmit={handleVerifyOtp} className="space-y-5">
              <div>
                <h3 className="text-xl font-bold text-white mb-1">📨 رمز التحقق</h3>
                <p className="text-blue-300 text-sm">
                  أُرسل رمز إلى: <span className="text-amber-400 font-semibold">{email}</span>
                </p>
              </div>
              <div>
                <label className="block text-sm font-semibold text-blue-200 mb-2">🔢 الرمز المكون من 4 أرقام</label>
                <input
                  type="text"
                  inputMode="numeric"
                  value={otp}
                  onChange={e => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  className="w-full px-4 py-5 bg-white/10 border border-white/20 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-amber-400 text-center text-3xl font-black tracking-[0.6em]"
                  placeholder="——"
                  required
                  maxLength={6}
                  dir="ltr"
                  autoFocus
                />
              </div>
              {error && <div className="bg-red-500/20 border border-red-500/40 text-red-300 px-4 py-3 rounded-xl text-sm">⚠️ {error}</div>}
              <button
                type="submit"
                disabled={loading || otp.length < 4}
                className="w-full py-4 bg-amber-400 text-[#0f2744] rounded-xl font-black text-base hover:bg-amber-300 transition-all disabled:opacity-60"
              >
                {loading ? '⏳ جاري التحقق...' : '✅ تحقق من الرمز'}
              </button>
              <button
                type="button"
                onClick={() => { setStep('email'); setOtp(''); setError(''); }}
                className="w-full py-2.5 bg-white/10 text-blue-300 rounded-xl text-sm hover:bg-white/20 transition-all"
              >
                ← العودة وتغيير البريد
              </button>
            </form>
          )}

          {/* ──────────────────────────────────────── */}
          {/* Step 3: Admin Password                   */}
          {/* ──────────────────────────────────────── */}
          {step === 'admin_password' && (
            <form onSubmit={handleAdminPassword} className="space-y-5">
              <div>
                <h3 className="text-xl font-bold text-white mb-1">🛡️ تأكيد هوية المالك</h3>
                <p className="text-blue-300 text-sm">أدخل كلمة سر الإدارة الخاصة بك</p>
              </div>
              <div className="bg-amber-400/10 border border-amber-400/30 rounded-xl p-4 flex items-center gap-3">
                <span className="text-3xl">👑</span>
                <div>
                  <p className="text-amber-300 font-black text-sm">الباشمهندس خالد سلمان</p>
                  <p className="text-blue-300 text-xs">مالك النظام — صلاحيات كاملة</p>
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-blue-200 mb-2">🔑 كلمة سر الإدارة</label>
                <div className="relative">
                  <input
                    type={showPass ? 'text' : 'password'}
                    value={adminPassword}
                    onChange={e => setAdminPassword(e.target.value)}
                    className="w-full px-4 py-3.5 bg-white/10 border border-white/20 rounded-xl text-white placeholder-blue-400 focus:outline-none focus:ring-2 focus:ring-amber-400 text-base"
                    placeholder="••••••••••••"
                    required
                    autoFocus
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass(!showPass)}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-blue-300 hover:text-white text-lg"
                  >
                    {showPass ? '🙈' : '👁️'}
                  </button>
                </div>
              </div>
              {error && <div className="bg-red-500/20 border border-red-500/40 text-red-300 px-4 py-3 rounded-xl text-sm">⚠️ {error}</div>}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-4 bg-amber-400 text-[#0f2744] rounded-xl font-black text-base hover:bg-amber-300 transition-all disabled:opacity-60"
              >
                {loading ? '⏳ جاري التحقق...' : '👑 دخول لوحة الإدارة'}
              </button>
            </form>
          )}
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-white/10 text-center">
          <p className="text-blue-400 text-xs">
            تصميم وبرمجة: <span className="text-amber-400 font-bold">{DEVELOPER.name}</span> • {DEVELOPER.title}
          </p>
          <p className="text-blue-500 text-xs mt-0.5">{DEVELOPER.email} • {DEVELOPER.phone}</p>
        </div>
      </div>
    </div>
  );
};

export default Login;
