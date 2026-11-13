import React, { useState, useEffect } from 'react';
import { getStudentByRegNoDB, getMarksDB, getFeesDB, getAttendanceDB, getGradesDB, getSectionsDB, getSubjectsDB } from '@/lib/db';
import type { Student, StudentMark, FeeInvoice, AttendanceRecord, Grade, Section, Subject } from '@/types';
import { formatCurrency, getTodayDate } from '@/lib/utils';
import { supabase } from '@/lib/supabase';
import { toast } from 'sonner';
import { SCHOOL_FULL_NAME, SCHOOL_FULL_ADDRESS, ACADEMIC_YEARS, DEVELOPER } from '@/constants';
import NewsFeed from '@/pages/news/NewsFeed';
import KhalidBrand from '@/components/KhalidBrand';

// ══════════════════════════════════════════════════════════════════
// 🎓 STUDENT PORTAL — Full-featured personal portal for each student
// Access: Academic Number only
// Tabs: profile, grades, fees, attendance, certificate, request, news, ai, qr
// ══════════════════════════════════════════════════════════════════

type PortalTab = 'profile' | 'grades' | 'fees' | 'attendance' | 'certificate' | 'request' | 'news' | 'ai' | 'qr';

const getGradeLabel = (score: number) => {
  if (score >= 90) return { label: 'ممتاز', color: 'text-green-700 bg-green-100' };
  if (score >= 80) return { label: 'جيد جداً', color: 'text-blue-700 bg-blue-100' };
  if (score >= 70) return { label: 'جيد', color: 'text-teal-700 bg-teal-100' };
  if (score >= 60) return { label: 'مقبول', color: 'text-amber-700 bg-amber-100' };
  return { label: 'ضعيف', color: 'text-red-700 bg-red-100' };
};

// AI Quick responses for student
const STUDENT_AI_RESPONSES: Record<string, string> = {
  'درجات': 'يمكنك مشاهدة درجاتك في تبويب "درجاتي" 📊\nللحصول على درجة عالية: راجع المواد بانتظام وأدِّ الواجبات في وقتها.',
  'رسوم': 'رسومك المدرسية موجودة في تبويب "رسومي" 💰\nلأي استفسار تواصل مع إدارة المدرسة.',
  'حضور': 'سجل حضورك وغيابك موجود في تبويب "الحضور" 🕒\nالحضور المنتظم يُحسّن درجاتك كثيراً.',
  'شهادة': 'اذهب لتبويب "شهادتي" 🎓 واختر نوع الاختبار والسنة لطباعة شهادتك.',
  'كلمة سر': 'تواصل مع إدارة المدرسة لإعادة تعيين كلمة السر الخاصة بك.',
  'مساعدة': 'أنا هنا للمساعدة! 😊\nيمكنني الإجابة على أسئلتك عن:\n• الدرجات والنتائج\n• الرسوم المدرسية\n• الحضور والغياب\n• الشهادات\n• النظام المدرسي',
};

interface AIMessage {
  role: 'user' | 'assistant';
  content: string;
}

const StudentPortal: React.FC = () => {
  const [regNo, setRegNo] = useState('');
  const [password, setPassword] = useState('');
  const [step, setStep] = useState<'login' | 'portal'>('login');
  const [student, setStudent] = useState<Student | null>(null);
  const [loading, setLoading] = useState(false);
  const [tab, setTab] = useState<PortalTab>('profile');
  const [marks, setMarks] = useState<StudentMark[]>([]);
  const [fees, setFees] = useState<FeeInvoice[]>([]);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [grades, setGrades] = useState<Grade[]>([]);
  const [sections, setSections] = useState<Section[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [examFilter, setExamFilter] = useState('midterm');
  const [yearFilter, setYearFilter] = useState(ACADEMIC_YEARS[0]);
  const [requestForm, setRequestForm] = useState({ type: 'complaint', title: '', description: '' });
  const [submitting, setSubmitting] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [aiMessages, setAiMessages] = useState<AIMessage[]>([
    { role: 'assistant', content: 'مرحباً! 👋 أنا مساعدك الذكي. كيف يمكنني مساعدتك اليوم؟' }
  ]);
  const [aiInput, setAiInput] = useState('');
  const [aiLoading, setAiLoading] = useState(false);

  // Auto-fill from URL param
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const reg = params.get('reg');
    if (reg) setRegNo(reg.toUpperCase());
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!regNo.trim()) return;
    setLoading(true);

    // Track visit
    await supabase.from('page_views').insert({ page: '/student', visitor_type: 'student' });

    const s = await getStudentByRegNoDB(regNo.trim().toUpperCase());
    if (!s) {
      toast.error('الرقم الأكاديمي غير صحيح أو غير مسجل');
      setLoading(false);
      return;
    }

    const [m, f, a, g, sec, sub] = await Promise.all([
      getMarksDB(s.id), getFeesDB(), getAttendanceDB(undefined, s.id),
      getGradesDB(), getSectionsDB(), getSubjectsDB()
    ]);

    setStudent(s);
    setMarks(m);
    setFees(f.filter(fee => fee.studentId === s.id));
    setAttendance(a);
    setGrades(g);
    setSections(sec);
    setSubjects(sub);
    setStep('portal');
    setLoading(false);
  };

  const getGradeName = (id: string) => grades.find(g => g.id === id)?.name || '-';
  const getSectionName = (id: string) => sections.find(s => s.id === id)?.name || '-';
  const getSubjectName = (id: string) => subjects.find(s => s.id === id)?.name || '-';

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !student) return;
    setUploadingPhoto(true);
    const ext = file.name.split('.').pop();
    const path = `${student.id}/profile.${ext}`;
    const { error } = await supabase.storage.from('student-photos').upload(path, file, { upsert: true });
    if (!error) {
      const { data } = supabase.storage.from('student-photos').getPublicUrl(path);
      await supabase.from('students').update({ profile_photo: data.publicUrl }).eq('id', student.id);
      setStudent(prev => prev ? { ...prev, profilePhoto: data.publicUrl } : null);
      toast.success('✅ تم تحديث الصورة الشخصية!');
    } else {
      toast.error('خطأ في رفع الصورة');
    }
    setUploadingPhoto(false);
  };

  const handleSubmitRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!student) return;
    setSubmitting(true);
    const { error } = await supabase.from('student_requests').insert({
      student_id: student.id,
      request_type: requestForm.type,
      title: requestForm.title,
      description: requestForm.description,
      status: 'pending',
    });
    if (!error) {
      toast.success('✅ تم إرسال طلبك بنجاح!');
      setRequestForm({ type: 'complaint', title: '', description: '' });
    } else {
      toast.error('خطأ في إرسال الطلب');
    }
    setSubmitting(false);
  };

  const sendAiMessage = async () => {
    if (!aiInput.trim() || aiLoading) return;
    const userMsg = aiInput.trim();
    setAiMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setAiInput('');
    setAiLoading(true);

    // Try OnSpace AI first
    let response = '';
    try {
      const res = await supabase.functions.invoke('onspace-ai', {
        body: {
          model: 'gpt-4o-mini',
          messages: [
            {
              role: 'system',
              content: `أنت مساعد ذكي لطلاب ${SCHOOL_FULL_NAME}. أجب بالعربية بشكل مختصر ومفيد على أسئلة الطالب المتعلقة بالمدرسة والدراسة والنظام.`
            },
            ...aiMessages.slice(-6).map(m => ({ role: m.role, content: m.content })),
            { role: 'user', content: userMsg }
          ],
          max_tokens: 500,
        }
      });
      response = res.data?.choices?.[0]?.message?.content || '';
    } catch { /* fall through */ }

    if (!response) {
      // Offline fallback
      const key = Object.keys(STUDENT_AI_RESPONSES).find(k => userMsg.includes(k));
      response = key
        ? STUDENT_AI_RESPONSES[key]
        : `شكراً على سؤالك عن "${userMsg}". 😊\n\nيمكنني مساعدتك في:\n• عرض درجاتك ونتائجك\n• متابعة رسومك المدرسية\n• سجل حضورك وغيابك\n• طباعة شهاداتك\n• تقديم طلبات للإدارة\n\nهل تحتاج مساعدة في أي من هذه الخدمات؟`;
    }

    setAiMessages(prev => [...prev, { role: 'assistant', content: response }]);
    setAiLoading(false);
  };

  const totalFees = fees.reduce((s, f) => s + f.total, 0);
  const presentCount = attendance.filter(a => a.status === 'present').length;
  const absentCount = attendance.filter(a => a.status === 'absent').length;
  const midMarks = marks.filter(m => m.examType === 'midterm');
  const avgMid = midMarks.length ? (midMarks.reduce((s, m) => s + m.finalScore, 0) / midMarks.length).toFixed(1) : '-';
  const filteredMarks = marks.filter(m => m.examType === examFilter && m.year === yearFilter);

  // ── LOGIN SCREEN ──
  if (step === 'login') {
    return (
      <div className="min-h-screen flex" dir="rtl" style={{ background: 'linear-gradient(135deg, #0f2744 0%, #1a3a5c 40%, #0d3320 100%)' }}>
        {/* Left info panel */}
        <div className="hidden lg:flex flex-1 flex-col justify-center items-center p-12 relative overflow-hidden">
          <div className="absolute top-20 right-20 w-64 h-64 rounded-full bg-amber-400/10 blur-3xl" />
          <div className="absolute bottom-20 left-20 w-48 h-48 rounded-full bg-green-400/10 blur-3xl" />
          <div className="relative text-center">
            <div className="w-24 h-24 mx-auto rounded-2xl bg-amber-400 flex items-center justify-center text-[#0f2744] font-black text-4xl mb-6 shadow-2xl">إ</div>
            <h1 className="text-4xl font-black text-white mb-2">{SCHOOL_FULL_NAME}</h1>
            <p className="text-blue-200 text-lg mb-1">بوابة الطالب الإلكترونية</p>
            <p className="text-blue-300 text-sm mb-8">{SCHOOL_FULL_ADDRESS}</p>
            <div className="grid grid-cols-2 gap-3 max-w-sm mx-auto">
              {[
                { icon: '📊', label: 'درجات ونتائج' },
                { icon: '💰', label: 'رسوم مالية' },
                { icon: '🕒', label: 'حضور وغياب' },
                { icon: '🎓', label: 'شهادات رسمية' },
                { icon: '📝', label: 'طلبات وشكاوى' },
                { icon: '🤖', label: 'مساعد ذكي' },
              ].map((f, i) => (
                <div key={i} className="bg-white/10 border border-white/20 rounded-xl p-3 text-white text-center">
                  <div className="text-2xl mb-1">{f.icon}</div>
                  <p className="text-xs font-semibold">{f.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Login panel */}
        <div className="w-full lg:w-[480px] flex flex-col justify-center p-8 lg:p-12 bg-white/5 backdrop-blur-sm">
          <div className="text-center mb-8">
            <div className="w-16 h-16 mx-auto rounded-2xl bg-amber-400 flex items-center justify-center text-[#0f2744] font-black text-2xl mb-4 lg:hidden">إ</div>
            <h2 className="text-2xl font-black text-white">🎓 بوابة الطالب</h2>
            <p className="text-blue-300 text-sm mt-2">أدخل رقمك الأكاديمي للدخول</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-5">
            <div className="bg-amber-400/10 border border-amber-400/30 rounded-xl p-4 text-center">
              <p className="text-amber-300 text-sm font-semibold">🔑 الرقم الأكاديمي</p>
              <p className="text-blue-300 text-xs mt-1">يبدأ بـ IKH — مثال: IKH2501</p>
            </div>

            <div>
              <label className="block text-sm font-semibold text-blue-200 mb-2">الرقم الأكاديمي *</label>
              <input
                type="text"
                value={regNo}
                onChange={e => setRegNo(e.target.value.toUpperCase())}
                className="w-full px-4 py-4 bg-white/10 border border-white/20 rounded-xl text-white placeholder-blue-300 focus:outline-none focus:ring-2 focus:ring-amber-400 text-center text-2xl font-black tracking-widest uppercase"
                placeholder="IKH2501"
                required
                dir="ltr"
                autoFocus
              />
            </div>

            <button type="submit" disabled={loading} className="w-full py-4 bg-amber-400 text-[#0f2744] rounded-xl font-black text-lg hover:bg-amber-300 transition-all disabled:opacity-60 shadow-lg shadow-amber-400/30">
              {loading ? '⏳ جاري الدخول...' : '🚀 دخول الحساب'}
            </button>

            <div className="text-center space-y-2">
              <a href="/community" className="block text-emerald-400 text-xs hover:text-white transition-colors">🇾🇪 المجتمع اليمني</a>
              <a href="/news" className="block text-blue-300 text-sm hover:text-amber-400 transition-colors">📰 أخبار المدرسة</a>
              <a href="/login" className="block text-blue-400 text-xs hover:text-white transition-colors">👑 دخول الإدارة</a>
              <a href="/" className="block text-blue-500 text-xs hover:text-blue-300 transition-colors">🏫 الصفحة الرئيسية</a>
            </div>
          </form>

          <div className="mt-10 pt-6 border-t border-white/10 text-center">
            <p className="text-blue-400 text-xs">{SCHOOL_FULL_ADDRESS}</p>
            <p className="text-blue-500 text-xs mt-1">تطوير: {DEVELOPER.name}</p>
          </div>
        </div>
      </div>
    );
  }

  // ── PORTAL ──
  const tabs: { id: PortalTab; icon: string; label: string }[] = [
    { id: 'profile', icon: '👤', label: 'ملفي' },
    { id: 'grades', icon: '📊', label: 'درجاتي' },
    { id: 'fees', icon: '💰', label: 'رسومي' },
    { id: 'attendance', icon: '🕒', label: 'الحضور' },
    { id: 'certificate', icon: '🎓', label: 'شهادتي' },
    { id: 'request', icon: '📝', label: 'طلب/شكوى' },
    { id: 'news', icon: '📰', label: 'أخبار' },
    { id: 'ai', icon: '🤖', label: 'مساعد' },
    { id: 'qr', icon: '📱', label: 'كودي' },
  ];

  return (
    <div className="min-h-screen bg-gray-50" dir="rtl">
      {/* Header */}
      <div style={{ background: 'linear-gradient(90deg, #0f2744, #1a6b3c)' }} className="text-white px-4 py-3 flex items-center justify-between shadow-lg">
        <div className="flex items-center gap-3">
          <div className="relative cursor-pointer" onClick={() => document.getElementById('photo-upload-input')?.click()}>
            {student?.profilePhoto ? (
              <img src={student.profilePhoto} alt="" className="w-11 h-11 rounded-full object-cover border-2 border-amber-400" />
            ) : (
              <div className="w-11 h-11 rounded-full bg-amber-400 flex items-center justify-center text-[#0f2744] font-black text-lg border-2 border-amber-300">
                {student?.firstName?.charAt(0)}
              </div>
            )}
            <div className="absolute -bottom-0.5 -left-0.5 w-4 h-4 bg-green-400 rounded-full border border-white text-xs flex items-center justify-center">📷</div>
            <input id="photo-upload-input" type="file" accept="image/*" className="hidden" onChange={handlePhotoUpload} />
          </div>
          <div>
            <p className="font-bold text-sm leading-tight">{student?.firstName} {student?.lastName}</p>
            <p className="text-xs text-blue-200">
              <span className="font-mono text-amber-400">{student?.regNo}</span> | {getGradeName(student?.gradeId || '')} | {getSectionName(student?.sectionId || '')}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="hidden sm:block text-xs text-blue-300 truncate max-w-[150px]">{SCHOOL_FULL_NAME}</span>
          <button onClick={() => setStep('login')} className="bg-red-600/80 hover:bg-red-500 px-3 py-1.5 rounded-lg text-xs font-semibold">🚪</button>
        </div>
      </div>

      {/* Quick Stats Bar */}
      <div className="bg-[#0d1f3c] text-white px-4 py-2 flex gap-5 overflow-x-auto text-xs whitespace-nowrap">
        <span>📚 <strong className="text-amber-400">{getGradeName(student?.gradeId || '')}</strong></span>
        <span>🔢 كشف: <strong className="text-amber-400">{student?.rollNo}</strong></span>
        <span>📊 متوسط: <strong className="text-amber-400">{avgMid}</strong></span>
        <span>✅ حضور: <strong className="text-green-400">{presentCount}</strong></span>
        <span>❌ غياب: <strong className="text-red-400">{absentCount}</strong></span>
        <span>💰 رسوم: <strong className="text-green-400">{formatCurrency(totalFees)}</strong></span>
      </div>

      {/* Tabs */}
      <div className="bg-white border-b border-gray-200 flex overflow-x-auto sticky top-0 z-20 shadow-sm">
        {tabs.map(t => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`flex items-center gap-1.5 px-3 py-3 text-xs font-semibold whitespace-nowrap transition-all border-b-2 min-w-fit ${
              tab === t.id
                ? 'border-amber-400 text-[#0f2744] bg-amber-50 font-bold'
                : 'border-transparent text-gray-500 hover:text-[#0f2744]'
            }`}
          >
            <span>{t.icon}</span>
            <span className="hidden sm:inline">{t.label}</span>
          </button>
        ))}
      </div>

      <div className="max-w-3xl mx-auto p-4 md:p-6">

        {/* ── Profile Tab ── */}
        {tab === 'profile' && student && (
          <div className="space-y-4">
            {/* Hero card */}
            <div style={{ background: 'linear-gradient(135deg, #0f2744, #1a3a5c)' }} className="text-white rounded-2xl p-6">
              <div className="flex flex-col md:flex-row items-center gap-5">
                <div className="relative cursor-pointer flex-shrink-0" onClick={() => document.getElementById('photo-upload-input')?.click()}>
                  <div className="w-28 h-28 rounded-2xl overflow-hidden border-4 border-amber-400 shadow-xl">
                    {student.profilePhoto ? (
                      <img src={student.profilePhoto} className="w-full h-full object-cover" alt="" />
                    ) : (
                      <div className="w-full h-full bg-amber-400 flex items-center justify-center text-[#0f2744] font-black text-5xl">
                        {student.firstName?.charAt(0)}
                      </div>
                    )}
                  </div>
                  {uploadingPhoto && (
                    <div className="absolute inset-0 bg-black/50 rounded-2xl flex items-center justify-center">
                      <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    </div>
                  )}
                  <div className="absolute bottom-1 left-1 bg-amber-400 text-[#0f2744] rounded-full p-1 text-xs cursor-pointer">📷</div>
                </div>
                <div className="text-center md:text-right">
                  <h2 className="text-3xl font-black mb-2">{student.firstName} {student.lastName}</h2>
                  <div className="flex flex-wrap gap-2 justify-center md:justify-start">
                    <span className="bg-amber-400/20 border border-amber-400/40 text-amber-300 px-3 py-1 rounded-full text-xs font-mono">{student.regNo}</span>
                    <span className="bg-green-400/20 text-green-300 border border-green-400/30 px-3 py-1 rounded-full text-xs">{getGradeName(student.gradeId)}</span>
                    <span className="bg-blue-400/20 text-blue-300 border border-blue-400/30 px-3 py-1 rounded-full text-xs">{getSectionName(student.sectionId)}</span>
                  </div>
                  <p className="text-blue-300 text-sm mt-2">🔢 رقم الكشف: <strong className="text-amber-400">{student.rollNo}</strong></p>
                  <p className="text-blue-400 text-xs mt-1 cursor-pointer hover:text-amber-400" onClick={() => document.getElementById('photo-upload-input')?.click()}>
                    📷 انقر على الصورة لتغييرها
                  </p>
                </div>
              </div>
            </div>

            {/* Stats cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {[
                { label: 'مجموع نصف السنة', value: midMarks.reduce((s, m) => s + m.finalScore, 0), icon: '📚', from: 'from-blue-600', to: 'to-blue-800' },
                { label: 'مجموع النهائي', value: marks.filter(m=>m.examType==='final').reduce((s, m) => s + m.finalScore, 0), icon: '🏆', from: 'from-green-600', to: 'to-green-800' },
                { label: 'إجمالي الرسوم', value: formatCurrency(totalFees), icon: '💰', from: 'from-amber-600', to: 'to-amber-800' },
                { label: 'نسبة الحضور', value: attendance.length ? `${Math.round((presentCount/attendance.length)*100)}%` : '0%', icon: '✅', from: 'from-purple-600', to: 'to-purple-800' },
              ].map((c, i) => (
                <div key={i} className={`bg-gradient-to-br ${c.from} ${c.to} text-white rounded-xl p-4 text-center`}>
                  <div className="text-2xl mb-1">{c.icon}</div>
                  <p className="text-lg font-black">{c.value}</p>
                  <p className="text-xs opacity-80 mt-0.5">{c.label}</p>
                </div>
              ))}
            </div>

            {/* Personal data */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
              <h3 className="font-bold text-[#0f2744] mb-4 text-sm">📋 البيانات الشخصية</h3>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-sm">
                {[
                  { label: 'الاسم الكامل', value: `${student.firstName} ${student.lastName}` },
                  { label: 'اسم الأب', value: student.fatherName || '-' },
                  { label: 'اسم الأم', value: student.motherName || '-' },
                  { label: 'تاريخ الميلاد', value: student.dob || '-' },
                  { label: 'الجنس', value: student.gender === 'male' ? '👦 ذكر' : '👧 أنثى' },
                  { label: 'الجنسية', value: student.nationality },
                  { label: 'الديانة', value: student.religion },
                  { label: 'رقم الهاتف', value: student.phone || '-' },
                  { label: 'العنوان', value: student.city || student.address || '-' },
                ].map(f => (
                  <div key={f.label} className="bg-gray-50 rounded-lg p-3">
                    <p className="text-gray-400 text-xs mb-1">{f.label}</p>
                    <p className="font-semibold text-[#0f2744] text-sm">{f.value}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Shareable link */}
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
              <h4 className="font-bold text-amber-800 text-sm mb-2">🔗 رابط حسابي الشخصي</h4>
              <div className="flex gap-2 items-center">
                <code className="flex-1 bg-white border border-amber-200 rounded-lg px-3 py-2 text-xs font-mono text-amber-700 break-all" dir="ltr">
                  {window.location.origin}/student?reg={student.regNo}
                </code>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(`${window.location.origin}/student?reg=${student.regNo}`);
                    toast.success('تم نسخ الرابط!');
                  }}
                  className="bg-amber-400 text-[#0f2744] px-3 py-2 rounded-lg text-xs font-bold hover:bg-amber-300 whitespace-nowrap"
                >
                  📋 نسخ
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ── Grades Tab ── */}
        {tab === 'grades' && (
          <div className="space-y-4">
            <div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm flex flex-wrap gap-3 items-center">
              <select value={examFilter} onChange={e => setExamFilter(e.target.value)} className="px-3 py-2 border border-gray-300 rounded-lg text-sm">
                <option value="monthly">شهري</option>
                <option value="midterm">نصف السنة</option>
                <option value="final">النهائي</option>
              </select>
              <select value={yearFilter} onChange={e => setYearFilter(e.target.value)} className="px-3 py-2 border border-gray-300 rounded-lg text-sm">
                {ACADEMIC_YEARS.map(y => <option key={y}>{y}</option>)}
              </select>
              <span className="text-xs text-gray-500">{filteredMarks.length} مادة</span>
            </div>

            {filteredMarks.length === 0 ? (
              <div className="text-center py-12 text-gray-400 bg-white rounded-xl border border-gray-100">
                <p className="text-4xl mb-2">📭</p>
                <p>لا توجد درجات مسجلة لهذا الاختبار</p>
              </div>
            ) : (
              <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="bg-[#0f2744] text-white px-4 py-3">
                  <p className="font-bold text-sm">📊 درجات {examFilter === 'midterm' ? 'نصف السنة' : examFilter === 'final' ? 'نهاية السنة' : 'الشهري'} — {yearFilter}</p>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-3 py-2.5 text-right font-semibold text-gray-600">#</th>
                        <th className="px-3 py-2.5 text-right font-semibold text-gray-600">المادة</th>
                        <th className="px-3 py-2.5 text-center font-semibold text-gray-600">واجبات</th>
                        <th className="px-3 py-2.5 text-center font-semibold text-gray-600">مواظبة</th>
                        <th className="px-3 py-2.5 text-center font-semibold text-gray-600">شفوي</th>
                        <th className="px-3 py-2.5 text-center font-semibold text-gray-600">تحريري</th>
                        <th className="px-3 py-2.5 text-center font-semibold text-gray-600">المجموع</th>
                        <th className="px-3 py-2.5 text-center font-semibold text-gray-600">التقدير</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredMarks.map((m, i) => {
                        const g = getGradeLabel(m.finalScore);
                        return (
                          <tr key={m.id} className={i % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                            <td className="px-3 py-2.5 text-gray-400 text-xs">{i + 1}</td>
                            <td className="px-3 py-2.5 font-semibold text-[#0f2744]">{getSubjectName(m.subjectId)}</td>
                            <td className="px-3 py-2.5 text-center text-xs">{m.classwork}</td>
                            <td className="px-3 py-2.5 text-center text-xs">{m.attendanceScore || 0}</td>
                            <td className="px-3 py-2.5 text-center text-xs">{m.activityScore || 0}</td>
                            <td className="px-3 py-2.5 text-center text-xs">{m.examScore}</td>
                            <td className="px-3 py-2.5 text-center">
                              <span className={`font-black text-base ${m.finalScore >= 50 ? 'text-green-700' : 'text-red-600'}`}>{m.finalScore}</span>
                            </td>
                            <td className="px-3 py-2.5 text-center">
                              <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${g.color}`}>{g.label}</span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                    <tfoot>
                      <tr className="bg-[#0f2744] text-white">
                        <td colSpan={6} className="px-3 py-3 font-bold text-center">المجموع</td>
                        <td className="px-3 py-3 text-center font-black text-xl text-amber-400">
                          {filteredMarks.reduce((s, m) => s + m.finalScore, 0)}
                        </td>
                        <td className="px-3 py-3 text-center text-xs">
                          متوسط: {filteredMarks.length ? (filteredMarks.reduce((s, m) => s + m.finalScore, 0) / filteredMarks.length).toFixed(1) : '0'}
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ── Fees Tab ── */}
        {tab === 'fees' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                { label: 'إجمالي الرسوم', value: formatCurrency(totalFees), icon: '💰', bg: 'from-green-600 to-green-800' },
                { label: 'عدد الفواتير', value: `${fees.length} فاتورة`, icon: '🧾', bg: 'from-[#0f2744] to-[#1a3a5c]' },
                { label: 'متوسط الفاتورة', value: fees.length ? formatCurrency(totalFees / fees.length) : '0', icon: '📊', bg: 'from-amber-600 to-amber-800' },
              ].map((c, i) => (
                <div key={i} className={`bg-gradient-to-br ${c.bg} text-white rounded-xl p-5 text-center`}>
                  <div className="text-3xl mb-1">{c.icon}</div>
                  <p className="text-xl font-black">{c.value}</p>
                  <p className="text-xs opacity-80 mt-1">{c.label}</p>
                </div>
              ))}
            </div>
            {fees.length === 0 ? (
              <div className="text-center py-12 text-gray-400 bg-white rounded-xl border border-gray-100">
                <p className="text-4xl mb-2">🧾</p>
                <p>لا توجد فواتير مسجلة</p>
              </div>
            ) : (
              <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-[#0f2744] text-white">
                    <tr>
                      <th className="px-3 py-3 text-right">السنة</th>
                      <th className="px-3 py-3 text-right">الشهر</th>
                      <th className="px-3 py-3 text-center">دراسي</th>
                      <th className="px-3 py-3 text-center">دورات</th>
                      <th className="px-3 py-3 text-center">مكتبة</th>
                      <th className="px-3 py-3 text-center">نقل</th>
                      <th className="px-3 py-3 text-center text-amber-400">الإجمالي</th>
                    </tr>
                  </thead>
                  <tbody>
                    {fees.map((f, i) => (
                      <tr key={f.id} className={i % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                        <td className="px-3 py-2.5">{f.year}</td>
                        <td className="px-3 py-2.5">{f.month}</td>
                        <td className="px-3 py-2.5 text-center">{f.tuitionFee.toLocaleString()}</td>
                        <td className="px-3 py-2.5 text-center">{f.courseFee.toLocaleString()}</td>
                        <td className="px-3 py-2.5 text-center">{f.libraryFee.toLocaleString()}</td>
                        <td className="px-3 py-2.5 text-center">{f.transportFee.toLocaleString()}</td>
                        <td className="px-3 py-2.5 text-center font-black text-green-700">{formatCurrency(f.total)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* ── Attendance Tab ── */}
        {tab === 'attendance' && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {[
                { label: 'حاضر', value: presentCount, from: 'from-green-600', to: 'to-green-800', icon: '✅' },
                { label: 'غائب', value: absentCount, from: 'from-red-600', to: 'to-red-800', icon: '❌' },
                { label: 'متأخر', value: attendance.filter(a => a.status === 'late').length, from: 'from-amber-600', to: 'to-amber-800', icon: '⏰' },
                { label: 'بعذر', value: attendance.filter(a => a.status === 'excused').length, from: 'from-blue-600', to: 'to-blue-800', icon: '📋' },
              ].map((c, i) => (
                <div key={i} className={`bg-gradient-to-br ${c.from} ${c.to} text-white rounded-xl p-4 text-center`}>
                  <div className="text-2xl mb-1">{c.icon}</div>
                  <p className="text-2xl font-black">{c.value}</p>
                  <p className="text-xs opacity-80">{c.label}</p>
                </div>
              ))}
            </div>
            {attendance.length === 0 ? (
              <div className="text-center py-12 text-gray-400 bg-white rounded-xl border border-gray-100">
                <p className="text-4xl mb-2">📅</p><p>لا يوجد سجل حضور</p>
              </div>
            ) : (
              <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-[#0f2744] text-white">
                      <tr>
                        <th className="px-4 py-3 text-right">التاريخ</th>
                        <th className="px-4 py-3 text-center">الحالة</th>
                        <th className="px-4 py-3 text-right">ملاحظات</th>
                      </tr>
                    </thead>
                    <tbody>
                      {attendance.map((a, i) => (
                        <tr key={a.id} className={i % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                          <td className="px-4 py-2.5 font-mono text-sm">{a.date}</td>
                          <td className="px-4 py-2.5 text-center">
                            <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                              a.status === 'present' ? 'bg-green-100 text-green-700' :
                              a.status === 'absent' ? 'bg-red-100 text-red-700' :
                              a.status === 'late' ? 'bg-amber-100 text-amber-700' : 'bg-blue-100 text-blue-700'
                            }`}>
                              {a.status === 'present' ? '✅ حاضر' : a.status === 'absent' ? '❌ غائب' : a.status === 'late' ? '⏰ متأخر' : '📋 بعذر'}
                            </span>
                          </td>
                          <td className="px-4 py-2.5 text-gray-400 text-xs">{a.notes || '-'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ── Certificate Tab ── */}
        {tab === 'certificate' && student && (
          <div className="space-y-4">
            <div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm space-y-3">
              <div className="flex flex-wrap gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">نوع الاختبار</label>
                  <select value={examFilter} onChange={e => setExamFilter(e.target.value)} className="px-3 py-2 border border-gray-300 rounded-lg text-sm">
                    <option value="monthly">شهري</option>
                    <option value="midterm">نصف السنة</option>
                    <option value="final">النهائي</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">السنة الدراسية</label>
                  <select value={yearFilter} onChange={e => setYearFilter(e.target.value)} className="px-3 py-2 border border-gray-300 rounded-lg text-sm">
                    {ACADEMIC_YEARS.map(y => <option key={y}>{y}</option>)}
                  </select>
                </div>
                <div className="flex items-end">
                  <button onClick={() => window.print()} className="px-5 py-2 bg-green-600 text-white rounded-lg text-sm font-semibold">
                    🖨️ طباعة
                  </button>
                </div>
              </div>
            </div>

            {filteredMarks.length === 0 ? (
              <div className="text-center py-12 text-gray-400 bg-white rounded-xl border border-gray-100">
                <p className="text-4xl mb-2">📭</p>
                <p>لا توجد درجات مسجلة لهذا الاختبار</p>
              </div>
            ) : (
              <div className="bg-white border-4 border-double border-[#0f2744] shadow-xl print-area overflow-hidden" id="student-cert">
                <div className="bg-[#0f2744] text-white text-center py-2.5">
                  <p className="text-xs font-bold tracking-widest">🇾🇪 الجمهورية اليمنية — وزارة التربية والتعليم 🇾🇪</p>
                  <p className="text-xs text-blue-300">إدارة التربية — محافظة الضالع — مديرية قعطبة</p>
                </div>
                <div className="flex items-center justify-between px-6 py-4 border-b-2 border-[#0f2744] bg-gradient-to-l from-amber-50 to-green-50">
                  <div className="w-14 h-14 rounded-full border-2 border-[#0f2744] flex items-center justify-center font-black text-[#0f2744] text-2xl bg-white">إ</div>
                  <div className="text-center flex-1 px-4">
                    <h1 className="text-xl font-black text-[#0f2744]">{SCHOOL_FULL_NAME}</h1>
                    <p className="text-xs text-gray-500 mt-0.5">قرية عزاب — قعطبة — الضالع — اليمن</p>
                    <div className="mt-2 inline-block bg-[#0f2744] text-white px-5 py-1 rounded-full text-xs font-bold">
                      🎓 كشف الدرجات — {examFilter === 'midterm' ? 'نصف العام' : examFilter === 'final' ? 'نهاية العام' : 'شهري'} {yearFilter}
                    </div>
                  </div>
                  <div className="w-14 h-14 flex flex-col overflow-hidden rounded border border-gray-300">
                    <div className="flex-1 bg-red-600" />
                    <div className="flex-1 bg-white flex items-center justify-center"><span className="text-green-700 text-base">★</span></div>
                    <div className="flex-1 bg-black" />
                  </div>
                </div>

                <div className="px-4 py-3 bg-gray-50 border-b border-gray-200 grid grid-cols-2 md:grid-cols-4 gap-2 text-xs">
                  {[
                    { l: 'اسم الطالب', v: `${student.firstName} ${student.lastName}` },
                    { l: 'الصف الدراسي', v: getGradeName(student.gradeId) },
                    { l: 'الشعبة', v: getSectionName(student.sectionId) },
                    { l: 'الرقم الأكاديمي', v: student.regNo },
                    { l: 'رقم الكشف', v: student.rollNo },
                    { l: 'اسم الأب', v: student.fatherName || '-' },
                    { l: 'السنة الدراسية', v: yearFilter },
                    { l: 'تاريخ الإصدار', v: getTodayDate() },
                  ].map(f => (
                    <div key={f.l} className="bg-white border border-gray-200 rounded p-2 text-center">
                      <p className="text-gray-400 text-xs">{f.l}</p>
                      <p className="font-bold text-[#0f2744] text-xs mt-0.5">{f.v}</p>
                    </div>
                  ))}
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-xs border-collapse">
                    <thead>
                      <tr className="bg-[#0f2744] text-white">
                        <th className="px-2 py-2 border border-[#1a3a5c] text-center">#</th>
                        <th className="px-3 py-2 border border-[#1a3a5c] text-right">المادة</th>
                        <th className="px-2 py-2 border border-[#1a3a5c] text-center">واجبات<br/>20</th>
                        <th className="px-2 py-2 border border-[#1a3a5c] text-center">مواظبة<br/>20</th>
                        <th className="px-2 py-2 border border-[#1a3a5c] text-center">شفوي<br/>20</th>
                        <th className="px-2 py-2 border border-[#1a3a5c] text-center">تحريري<br/>40</th>
                        <th className="px-2 py-2 border border-[#1a3a5c] text-center bg-[#1a3a5c]">المجموع<br/>100</th>
                        <th className="px-2 py-2 border border-[#1a3a5c] text-center">التقدير</th>
                        <th className="px-2 py-2 border border-[#1a3a5c] text-center">النتيجة</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredMarks.map((m, i) => {
                        const g = getGradeLabel(m.finalScore);
                        return (
                          <tr key={m.id} className={i % 2 === 0 ? 'bg-white' : 'bg-blue-50/20'}>
                            <td className="px-2 py-2 border border-gray-200 text-center text-gray-400">{i + 1}</td>
                            <td className="px-3 py-2 border border-gray-200 font-bold text-[#0f2744]">{getSubjectName(m.subjectId)}</td>
                            <td className="px-2 py-2 border border-gray-200 text-center">{m.classwork}</td>
                            <td className="px-2 py-2 border border-gray-200 text-center">{m.attendanceScore || 0}</td>
                            <td className="px-2 py-2 border border-gray-200 text-center">{m.activityScore || 0}</td>
                            <td className="px-2 py-2 border border-gray-200 text-center">{m.examScore}</td>
                            <td className={`px-2 py-2 border border-gray-200 text-center font-black text-sm ${m.finalScore >= 50 ? 'text-green-700' : 'text-red-600'}`}>{m.finalScore}</td>
                            <td className="px-2 py-2 border border-gray-200 text-center">
                              <span className={`text-xs px-1.5 py-0.5 rounded-full font-semibold ${g.color}`}>{g.label}</span>
                            </td>
                            <td className="px-2 py-2 border border-gray-200 text-center">
                              <span className={`font-bold text-xs ${m.finalScore >= 50 ? 'text-green-700' : 'text-red-600'}`}>{m.finalScore >= 50 ? 'ناجح' : 'راسب'}</span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                    <tfoot>
                      <tr className="bg-[#0f2744] text-white">
                        <td colSpan={6} className="px-3 py-2 text-center font-bold border border-[#1a3a5c]">المجموع الكلي</td>
                        <td className="px-3 py-2 text-center font-black text-lg text-amber-400 border border-[#1a3a5c]">
                          {filteredMarks.reduce((s, m) => s + m.finalScore, 0)}
                        </td>
                        <td className="px-3 py-2 text-center text-xs border border-[#1a3a5c]">
                          {filteredMarks.length ? (filteredMarks.reduce((s, m) => s + m.finalScore, 0) / filteredMarks.length).toFixed(1) : '-'}
                        </td>
                        <td className="px-3 py-2 text-center border border-[#1a3a5c]">
                          {filteredMarks.reduce((s, m) => s + m.finalScore, 0) / filteredMarks.length >= 50 ? '🏆 ناجح' : '❌ راسب'}
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>

                <div className="px-4 py-4 border-t-2 border-[#0f2744]">
                  <div className="grid grid-cols-3 gap-6 text-center text-xs">
                    {['وكيل المدرسة', 'مدير المدرسة', 'أمين السر'].map(s => (
                      <div key={s}>
                        <p className="font-bold text-[#0f2744] mb-8">{s}</p>
                        <div className="border-t-2 border-[#0f2744] pt-2">
                          <p className="text-gray-400 text-xs">الاسم والتوقيع</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ── Request Tab ── */}
        {tab === 'request' && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h3 className="font-bold text-[#0f2744] text-lg mb-5">📝 تقديم طلب أو شكوى</h3>
            <form onSubmit={handleSubmitRequest} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">نوع الطلب</label>
                <select value={requestForm.type} onChange={e => setRequestForm(p => ({ ...p, type: e.target.value }))} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm">
                  <option value="complaint">شكوى</option>
                  <option value="correction">طلب تصحيح بيانات</option>
                  <option value="certificate">طلب شهادة</option>
                  <option value="exemption">طلب إعفاء من رسوم</option>
                  <option value="transfer">طلب نقل</option>
                  <option value="other">طلب آخر</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">عنوان الطلب</label>
                <input type="text" value={requestForm.title} onChange={e => setRequestForm(p => ({ ...p, title: e.target.value }))} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" placeholder="اكتب عنوان طلبك..." required />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">تفاصيل الطلب</label>
                <textarea value={requestForm.description} onChange={e => setRequestForm(p => ({ ...p, description: e.target.value }))} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm h-32 resize-none" placeholder="اشرح طلبك بالتفصيل..." required />
              </div>
              <button type="submit" disabled={submitting} className="w-full py-3 bg-[#0f2744] text-white rounded-xl font-bold hover:bg-[#1a3a5c] transition-colors disabled:opacity-60">
                {submitting ? '⏳ جاري الإرسال...' : '📨 إرسال الطلب'}
              </button>
            </form>
          </div>
        )}

        {/* ── News Tab ── */}
        {tab === 'news' && <NewsFeed isAdmin={false} />}

        {/* ── AI Tab ── */}
        {tab === 'ai' && (
          <div className="flex flex-col h-[500px] bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="bg-[#0f2744] text-white px-4 py-3 flex items-center gap-3">
              <span className="text-xl">🤖</span>
              <div>
                <p className="font-bold text-sm">المساعد الذكي الشخصي</p>
                <p className="text-blue-300 text-xs">اسألني عن أي شيء يخص مدرستك</p>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {aiMessages.map((m, i) => (
                <div key={i} className={`flex gap-2 ${m.role === 'user' ? 'flex-row-reverse' : ''}`}>
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm flex-shrink-0 ${m.role === 'assistant' ? 'bg-[#0f2744] text-white' : 'bg-amber-400 text-[#0f2744] font-black'}`}>
                    {m.role === 'assistant' ? '🤖' : student?.firstName?.charAt(0)}
                  </div>
                  <div className={`max-w-[80%] rounded-2xl px-3 py-2 text-sm leading-relaxed whitespace-pre-line ${m.role === 'user' ? 'bg-[#0f2744] text-white rounded-tr-sm' : 'bg-gray-100 text-gray-800 rounded-tl-sm'}`}>
                    {m.content}
                  </div>
                </div>
              ))}
              {aiLoading && (
                <div className="flex gap-2">
                  <div className="w-8 h-8 rounded-full bg-[#0f2744] text-white flex items-center justify-center text-sm">🤖</div>
                  <div className="bg-gray-100 rounded-2xl rounded-tl-sm px-3 py-2">
                    <div className="flex gap-1"><div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" /><div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} /><div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} /></div>
                  </div>
                </div>
              )}
            </div>
            <div className="p-3 border-t border-gray-100 flex gap-2">
              <input
                value={aiInput}
                onChange={e => setAiInput(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter') sendAiMessage(); }}
                placeholder="اكتب سؤالك..."
                className="flex-1 px-3 py-2 border border-gray-200 rounded-xl text-sm outline-none focus:border-[#0f2744]"
              />
              <button onClick={sendAiMessage} disabled={!aiInput.trim() || aiLoading} className="w-10 h-10 bg-[#0f2744] text-white rounded-xl flex items-center justify-center disabled:opacity-40">
                <svg className="w-4 h-4 rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                </svg>
              </button>
            </div>
          </div>
        )}

        {/* ── QR Code Tab ── */}
        {tab === 'qr' && student && (
          <div className="space-y-4">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 text-center">
              <h3 className="font-bold text-[#0f2744] text-lg mb-2">📱 كودي الخاص</h3>
              <p className="text-gray-500 text-sm mb-6">هذا الكود يفتح بيانات حسابك مباشرة</p>

              {/* QR Code display using Google Charts API */}
              <div className="w-48 h-48 mx-auto bg-white border-4 border-[#0f2744] rounded-2xl p-3 shadow-xl mb-4">
                <img
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${encodeURIComponent(`${window.location.origin}/student?reg=${student.regNo}`)}&bgcolor=ffffff&color=0f2744`}
                  alt="QR Code"
                  className="w-full h-full"
                  onError={e => {
                    (e.target as HTMLImageElement).style.display = 'none';
                    (e.target as HTMLImageElement).parentElement!.innerHTML = `<div class="w-full h-full flex items-center justify-center bg-gray-50 rounded-xl"><p class="text-xs text-gray-400 text-center">QR Code<br/>${student.regNo}</p></div>`;
                  }}
                />
              </div>

              <div className="bg-[#0f2744] text-amber-400 font-black text-3xl tracking-widest font-mono py-3 px-6 rounded-xl inline-block mb-4">
                {student.regNo}
              </div>

              <p className="text-gray-500 text-sm mb-6">{student.firstName} {student.lastName}<br/>{getGradeName(student.gradeId)} — {getSectionName(student.sectionId)}</p>

              <div className="flex gap-3 justify-center flex-wrap">
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(`${window.location.origin}/student?reg=${student.regNo}`);
                    toast.success('تم نسخ الرابط!');
                  }}
                  className="bg-[#0f2744] text-white px-5 py-2.5 rounded-xl font-bold text-sm hover:bg-[#1a3a5c]"
                >
                  🔗 نسخ الرابط
                </button>
                <button
                  onClick={() => {
                    navigator.share?.({
                      title: `بوابة الطالب — ${student.firstName}`,
                      url: `${window.location.origin}/student?reg=${student.regNo}`
                    }) || navigator.clipboard.writeText(`${window.location.origin}/student?reg=${student.regNo}`);
                  }}
                  className="bg-green-600 text-white px-5 py-2.5 rounded-xl font-bold text-sm hover:bg-green-700"
                >
                  📤 مشاركة
                </button>
                <button onClick={() => window.print()} className="bg-amber-400 text-[#0f2744] px-5 py-2.5 rounded-xl font-bold text-sm hover:bg-amber-300">
                  🖨️ طباعة
                </button>
              </div>
            </div>

            {/* School QR */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 text-center">
              <h3 className="font-bold text-[#0f2744] text-base mb-2">🏫 كود المدرسة</h3>
              <p className="text-gray-500 text-xs mb-4">شارك هذا الكود للوصول لصفحة المدرسة</p>
              <div className="w-32 h-32 mx-auto bg-white border-2 border-gray-300 rounded-xl p-2 mb-3">
                <img
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=112x112&data=${encodeURIComponent(window.location.origin)}&bgcolor=ffffff&color=0f2744`}
                  alt="School QR"
                  className="w-full h-full"
                  onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }}
                />
              </div>
              <p className="text-xs text-gray-500 font-mono" dir="ltr">{window.location.origin}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default StudentPortal;
