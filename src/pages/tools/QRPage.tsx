import React, { useState, useEffect, useRef } from 'react';
import { SCHOOL_FULL_NAME, SCHOOL_FULL_ADDRESS, DEVELOPER } from '@/constants';
import { supabase } from '@/lib/supabase';
import { toast } from 'sonner';
import { getStudentsDB } from '@/lib/db';

// ══════════════════════════════════════════════════════════════════
// 🔗 QR CODE PAGE — Admin tool for school QR + student QR codes
// ══════════════════════════════════════════════════════════════════

// QR code via API (no extra packages needed)
const QR_API = (text: string, size = 200) =>
  `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&data=${encodeURIComponent(text)}&bgcolor=ffffff&color=0f2744&margin=10`;

const QRPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'school' | 'student' | 'portal'>('school');
  const [students, setStudents] = useState<{ id: string; firstName: string; lastName: string; regNo: string; gradeId: string; rollNo: string }[]>([]);
  const [searchQ, setSearchQ] = useState('');
  const [selectedStudent, setSelectedStudent] = useState<typeof students[0] | null>(null);
  const [qrSize, setQrSize] = useState(200);
  const schoolUrl = window.location.origin;
  const portalUrl = `${window.location.origin}/student`;

  useEffect(() => {
    getStudentsDB().then(s => setStudents(s));
  }, []);

  const filtered = students.filter(s =>
    !searchQ || `${s.firstName} ${s.lastName} ${s.regNo}`.toLowerCase().includes(searchQ.toLowerCase())
  );

  const downloadQR = (url: string, filename: string) => {
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.target = '_blank';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('جاري تنزيل الكود...');
  };

  const printCard = (studentRegNo: string, studentName: string) => {
    const studentUrl = `${window.location.origin}/student?reg=${studentRegNo}`;
    const qrUrl = QR_API(studentUrl, 200);
    const win = window.open('', '_blank');
    if (!win) return;
    win.document.write(`
      <!DOCTYPE html>
      <html dir="rtl" lang="ar">
      <head>
        <meta charset="UTF-8">
        <title>بطاقة طالب - ${studentName}</title>
        <style>
          @import url('https://fonts.googleapis.com/css2?family=Cairo:wght@400;700;900&display=swap');
          body { font-family: 'Cairo', sans-serif; background: white; margin: 0; padding: 20px; }
          .card {
            width: 85mm; height: 54mm;
            border: 3px solid #0f2744;
            border-radius: 10px;
            padding: 10px;
            display: flex;
            align-items: center;
            gap: 10px;
            background: linear-gradient(135deg, #0f2744 0%, #1a3a5c 100%);
            color: white;
            page-break-inside: avoid;
          }
          .qr { flex-shrink: 0; background: white; border-radius: 6px; padding: 4px; }
          .qr img { width: 90px; height: 90px; display: block; }
          .info { flex: 1; }
          .school-name { font-size: 8px; color: #93c5fd; font-weight: 700; margin-bottom: 4px; }
          .student-name { font-size: 13px; font-weight: 900; color: white; margin-bottom: 3px; }
          .reg-no { font-size: 14px; font-weight: 900; color: #fbbf24; font-family: monospace; margin-bottom: 2px; }
          .scan-hint { font-size: 7px; color: #93c5fd; }
          .flag { display: flex; flex-direction: column; width: 20px; height: 14px; overflow: hidden; border-radius: 2px; margin-left: auto; flex-shrink: 0; }
          .flag-red { flex: 1; background: #dc2626; }
          .flag-white { flex: 1; background: white; display: flex; align-items: center; justify-content: center; }
          .flag-black { flex: 1; background: black; }
          @media print {
            body { margin: 0; padding: 5mm; }
            .card { margin: 0 auto; }
            .no-print { display: none; }
          }
        </style>
      </head>
      <body>
        <div class="no-print" style="text-align:center; margin-bottom: 15px;">
          <button onclick="window.print()" style="background:#0f2744; color:white; border:none; padding:10px 20px; border-radius:8px; font-size:14px; cursor:pointer; font-family:Cairo,sans-serif;">
            🖨️ طباعة البطاقة
          </button>
        </div>
        <div class="card">
          <div class="qr">
            <img src="${qrUrl}" alt="QR" />
          </div>
          <div class="info">
            <div class="school-name">${SCHOOL_FULL_NAME}</div>
            <div class="student-name">${studentName}</div>
            <div class="reg-no">${studentRegNo}</div>
            <div class="scan-hint">امسح الكود للدخول لحسابك</div>
          </div>
          <div style="display:flex; flex-direction:column; align-items:center; gap:4px;">
            <div class="flag">
              <div class="flag-red"></div>
              <div class="flag-white"><span style="color:#15803d; font-weight:900; font-size:8px;">★</span></div>
              <div class="flag-black"></div>
            </div>
            <span style="font-size:7px; color:#93c5fd;">🇾🇪</span>
          </div>
        </div>
      </body>
      </html>
    `);
    win.document.close();
  };

  const tabs = [
    { id: 'school' as const, icon: '🏫', label: 'الموقع الرسمي' },
    { id: 'portal' as const, icon: '🎓', label: 'بوابة الطلاب' },
    { id: 'student' as const, icon: '👤', label: 'كود طالب' },
  ];

  return (
    <div dir="rtl">
      <div className="page-title">📱 كودات QR — روابط المدرسة والطلاب</div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6 flex-wrap">
        {tabs.map(t => (
          <button
            key={t.id}
            onClick={() => setActiveTab(t.id)}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-sm transition-all ${
              activeTab === t.id
                ? 'bg-[#0f2744] text-white shadow-lg'
                : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
            }`}
          >
            <span>{t.icon}</span>
            <span>{t.label}</span>
          </button>
        ))}
      </div>

      {/* ── School QR ── */}
      {activeTab === 'school' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 text-center">
            <h3 className="font-black text-[#0f2744] text-lg mb-2">🏫 كود QR الموقع الرسمي</h3>
            <p className="text-gray-500 text-sm mb-5">امسح لفتح الصفحة الرئيسية للمدرسة</p>
            <div className="inline-block p-4 border-4 border-double border-[#0f2744] rounded-2xl mb-5">
              <img
                src={QR_API(schoolUrl, qrSize)}
                alt="QR - School"
                className="block mx-auto rounded-xl"
                style={{ width: qrSize, height: qrSize }}
              />
            </div>
            <div className="bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-xs font-mono text-gray-600 mb-4 break-all text-center">
              {schoolUrl}
            </div>
            <div className="flex gap-2 justify-center flex-wrap">
              <select
                value={qrSize}
                onChange={e => setQrSize(Number(e.target.value))}
                className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
              >
                <option value={150}>صغير (150px)</option>
                <option value={200}>متوسط (200px)</option>
                <option value={300}>كبير (300px)</option>
                <option value={400}>كبير جداً (400px)</option>
              </select>
              <button
                onClick={() => downloadQR(QR_API(schoolUrl, qrSize), 'school-qr.png')}
                className="btn-primary text-sm"
              >
                ⬇️ تنزيل الكود
              </button>
              <button
                onClick={() => { navigator.clipboard.writeText(schoolUrl); toast.success('تم نسخ الرابط!'); }}
                className="btn-secondary text-sm"
              >
                📋 نسخ الرابط
              </button>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <h3 className="font-black text-[#0f2744] text-lg mb-4">📋 تعليمات الاستخدام</h3>
            <div className="space-y-3">
              {[
                { n: 1, t: 'طباعة الكود', d: 'اطبع كود QR وضعه على لوحة الإعلانات بالمدرسة' },
                { n: 2, t: 'مشاركة رقمية', d: 'أرسل الصورة لمجموعات الواتساب الخاصة بأولياء الأمور' },
                { n: 3, t: 'تثبيت التطبيق', d: 'عند فتح الرابط يمكن تثبيت التطبيق مباشرة على الجوال' },
                { n: 4, t: 'دخول مباشر', d: 'الطلاب يفتحون بوابتهم بمسح الكود فوراً' },
              ].map(item => (
                <div key={item.n} className="flex gap-3 items-start">
                  <div className="w-7 h-7 rounded-full bg-[#0f2744] text-white flex items-center justify-center text-xs font-black flex-shrink-0 mt-0.5">{item.n}</div>
                  <div>
                    <p className="font-semibold text-[#0f2744] text-sm">{item.t}</p>
                    <p className="text-gray-500 text-xs">{item.d}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ── Portal QR ── */}
      {activeTab === 'portal' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 text-center">
            <h3 className="font-black text-[#0f2744] text-lg mb-2">🎓 كود QR بوابة الطلاب</h3>
            <p className="text-gray-500 text-sm mb-5">امسح للوصول لبوابة دخول الطلاب</p>
            <div className="inline-block p-4 border-4 border-double border-amber-500 rounded-2xl mb-5">
              <img
                src={QR_API(portalUrl, 200)}
                alt="QR - Portal"
                className="block mx-auto rounded-xl"
                width={200}
                height={200}
              />
            </div>
            <div className="bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 text-xs font-mono text-amber-700 mb-4 break-all text-center">
              {portalUrl}
            </div>
            <div className="flex gap-2 justify-center flex-wrap">
              <button
                onClick={() => downloadQR(QR_API(portalUrl, 300), 'student-portal-qr.png')}
                className="btn-primary text-sm"
              >
                ⬇️ تنزيل
              </button>
              <button
                onClick={() => { navigator.clipboard.writeText(portalUrl); toast.success('تم نسخ رابط بوابة الطلاب!'); }}
                className="btn-secondary text-sm"
              >
                📋 نسخ الرابط
              </button>
            </div>
          </div>

          <div className="bg-gradient-to-br from-[#0f2744] to-[#1a6b3c] text-white rounded-2xl p-6">
            <h3 className="font-black text-lg mb-4">🎯 لوحة المشاركة</h3>
            <div className="flex justify-center mb-4">
              <div className="bg-white p-3 rounded-xl">
                <img src={QR_API(portalUrl, 150)} alt="Portal QR" width={150} height={150} className="block" />
              </div>
            </div>
            <p className="text-center text-sm text-blue-200 mb-2">{SCHOOL_FULL_NAME}</p>
            <p className="text-center text-xs text-blue-300 mb-4">امسح كود QR للدخول لبوابة الطلاب</p>
            <div className="bg-amber-400 text-[#0f2744] text-center py-2 rounded-xl font-black text-sm">
              🎓 {portalUrl}
            </div>
          </div>
        </div>
      )}

      {/* ── Student QR ── */}
      {activeTab === 'student' && (
        <div className="space-y-5">
          <div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm">
            <input
              type="text"
              value={searchQ}
              onChange={e => setSearchQ(e.target.value)}
              className="form-input"
              placeholder="🔍 ابحث عن طالب بالاسم أو الرقم الأكاديمي..."
            />
          </div>

          {selectedStudent ? (
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-black text-[#0f2744] text-lg">
                  🎓 كود QR — {selectedStudent.firstName} {selectedStudent.lastName}
                </h3>
                <button onClick={() => setSelectedStudent(null)} className="btn-secondary text-sm">← رجوع</button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                <div className="text-center">
                  <div className="inline-block p-4 border-4 border-double border-[#0f2744] rounded-2xl mb-4">
                    <img
                      src={QR_API(`${window.location.origin}/student?reg=${selectedStudent.regNo}`, 200)}
                      alt="Student QR"
                      width={200}
                      height={200}
                      className="block rounded-xl"
                    />
                  </div>
                  <div className="bg-gray-50 rounded-lg px-3 py-2 text-xs font-mono text-gray-600 mb-4 break-all">
                    {window.location.origin}/student?reg={selectedStudent.regNo}
                  </div>
                  <div className="flex gap-2 justify-center flex-wrap">
                    <button
                      onClick={() => downloadQR(
                        QR_API(`${window.location.origin}/student?reg=${selectedStudent.regNo}`, 300),
                        `student-${selectedStudent.regNo}-qr.png`
                      )}
                      className="btn-primary text-sm"
                    >
                      ⬇️ تنزيل الكود
                    </button>
                    <button
                      onClick={() => printCard(selectedStudent.regNo, `${selectedStudent.firstName} ${selectedStudent.lastName}`)}
                      className="btn-success text-sm"
                    >
                      🖨️ طباعة بطاقة
                    </button>
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(`${window.location.origin}/student?reg=${selectedStudent.regNo}`);
                        toast.success('تم نسخ الرابط الشخصي!');
                      }}
                      className="btn-secondary text-sm"
                    >
                      📋 نسخ الرابط
                    </button>
                  </div>
                </div>

                {/* Student Info */}
                <div className="bg-gradient-to-br from-[#0f2744] to-[#1a3a5c] text-white rounded-2xl p-5">
                  <div className="w-16 h-16 bg-amber-400 rounded-2xl flex items-center justify-center text-[#0f2744] font-black text-2xl mb-4 mx-auto">
                    {selectedStudent.firstName?.charAt(0)}
                  </div>
                  <p className="text-center font-black text-xl mb-1">{selectedStudent.firstName} {selectedStudent.lastName}</p>
                  <p className="text-center text-amber-400 font-mono font-black text-lg mb-4">{selectedStudent.regNo}</p>
                  <div className="space-y-2">
                    {[
                      { label: 'الرقم الأكاديمي', value: selectedStudent.regNo },
                      { label: 'رقم الكشف', value: selectedStudent.rollNo },
                    ].map(f => (
                      <div key={f.label} className="flex justify-between bg-white/10 rounded-lg px-3 py-2 text-sm">
                        <span className="text-blue-300">{f.label}</span>
                        <span className="font-bold text-amber-400">{f.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {filtered.slice(0, 20).map(s => (
                <div
                  key={s.id}
                  onClick={() => setSelectedStudent(s)}
                  className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 hover:shadow-md hover:border-[#0f2744]/30 cursor-pointer transition-all group"
                >
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-11 h-11 rounded-xl bg-[#0f2744] text-white flex items-center justify-center font-black text-base flex-shrink-0 group-hover:bg-amber-400 group-hover:text-[#0f2744] transition-colors">
                      {s.firstName?.charAt(0)}
                    </div>
                    <div className="min-w-0">
                      <p className="font-bold text-sm text-[#0f2744] truncate">{s.firstName} {s.lastName}</p>
                      <p className="text-xs font-mono text-amber-600">{s.regNo}</p>
                    </div>
                  </div>
                  <div className="flex justify-center">
                    <img
                      src={QR_API(`${window.location.origin}/student?reg=${s.regNo}`, 80)}
                      alt={`QR-${s.regNo}`}
                      width={80}
                      height={80}
                      className="rounded-lg border border-gray-200"
                    />
                  </div>
                  <p className="text-center text-xs text-gray-400 mt-2">اضغط للتفاصيل</p>
                </div>
              ))}
              {filtered.length === 0 && (
                <div className="col-span-full text-center py-12 text-gray-400">
                  <p className="text-4xl mb-2">🔍</p>
                  <p>لا يوجد طالب بهذا الاسم أو الرقم</p>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default QRPage;
