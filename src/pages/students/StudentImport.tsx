import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { saveStudentDB, getGradesDB, getSectionsDB } from '@/lib/db';
import { Grade, Section } from '@/types';
import { toast } from 'sonner';

interface ImportedStudent {
  firstName: string;
  lastName: string;
  fatherName: string;
  gender: 'male' | 'female';
  gradeId: string;
  sectionId: string;
  phone: string;
  dob: string;
  nationality: string;
  religion: string;
  address: string;
  city: string;
  [key: string]: unknown;
}

const StudentImport: React.FC = () => {
  const navigate = useNavigate();
  const fileRef = useRef<HTMLInputElement>(null);
  const [grades, setGrades] = useState<Grade[]>([]);
  const [sections, setSections] = useState<Section[]>([]);
  const [preview, setPreview] = useState<ImportedStudent[]>([]);
  const [loading, setLoading] = useState(false);
  const [imported, setImported] = useState(0);
  const [errors, setErrors] = useState<string[]>([]);
  const [defaultGradeId, setDefaultGradeId] = useState('');
  const [defaultSectionId, setDefaultSectionId] = useState('');

  React.useEffect(() => {
    Promise.all([getGradesDB(), getSectionsDB()]).then(([g, s]) => {
      setGrades(g); setSections(s);
    });
  }, []);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const ext = file.name.split('.').pop()?.toLowerCase();
    if (!['csv', 'txt'].includes(ext || '')) {
      toast.error('يُرجى رفع ملف CSV فقط');
      return;
    }
    const text = await file.text();
    parseCSV(text);
  };

  const parseCSV = (text: string) => {
    const lines = text.trim().split('\n');
    if (lines.length < 2) { toast.error('الملف فارغ أو لا يحتوي على بيانات'); return; }
    const headers = lines[0].split(',').map(h => h.trim().replace(/["']/g, ''));
    const rows: ImportedStudent[] = [];
    const errs: string[] = [];
    for (let i = 1; i < lines.length; i++) {
      const vals = lines[i].split(',').map(v => v.trim().replace(/["']/g, ''));
      if (vals.length < 2) continue;
      const row: ImportedStudent = {
        firstName: '', lastName: '', fatherName: '', gender: 'male',
        gradeId: defaultGradeId, sectionId: defaultSectionId,
        phone: '', dob: '', nationality: 'يمني', religion: 'إسلام',
        address: '', city: '',
      };
      headers.forEach((h, idx) => {
        const lh = h.toLowerCase();
        const val = vals[idx] || '';
        if (['first_name', 'firstname', 'الاسم_الأول', 'الاسم'].includes(lh)) row.firstName = val;
        else if (['last_name', 'lastname', 'الاسم_الأخير', 'اللقب'].includes(lh)) row.lastName = val;
        else if (['father_name', 'fathername', 'اسم_الأب'].includes(lh)) row.fatherName = val;
        else if (['gender', 'الجنس'].includes(lh)) row.gender = (val === 'أنثى' || val === 'female') ? 'female' : 'male';
        else if (['phone', 'mobile', 'الهاتف'].includes(lh)) row.phone = val;
        else if (['dob', 'birth_date', 'تاريخ_الميلاد'].includes(lh)) row.dob = val;
        else if (['address', 'العنوان'].includes(lh)) row.address = val;
        else if (['city', 'المدينة'].includes(lh)) row.city = val;
      });
      if (!row.firstName) { errs.push(`السطر ${i + 1}: الاسم الأول مطلوب`); continue; }
      rows.push(row);
    }
    setPreview(rows);
    setErrors(errs);
    if (rows.length) toast.success(`تم قراءة ${rows.length} طالب من الملف`);
  };

  const handleImport = async () => {
    if (!preview.length) { toast.error('لا توجد بيانات للاستيراد'); return; }
    if (!defaultGradeId || !defaultSectionId) { toast.error('يرجى تحديد الصف والشعبة الافتراضية'); return; }
    setLoading(true);
    let count = 0;
    const errs: string[] = [];
    for (const row of preview) {
      try {
        await saveStudentDB({
          ...row,
          gradeId: row.gradeId || defaultGradeId,
          sectionId: row.sectionId || defaultSectionId,
          motherName: '', birthPlace: '', age: '',
          district: '', previousSchool: '', previousSchoolAddress: '',
          fatherOccupation: '', motherOccupation: '', password: '',
          email: '',
          year: new Date().getFullYear().toString(),
          profilePhoto: '',
        });
        count++;
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : 'خطأ';
        errs.push(`${row.firstName}: ${msg}`);
      }
    }
    setImported(count);
    setErrors(errs);
    setLoading(false);
    toast.success(`✅ تم استيراد ${count} طالب بنجاح!`);
  };

  const csvTemplate = `first_name,last_name,father_name,gender,phone,dob,address,city
أحمد,محمد,علي,ذكر,771234567,2010-01-15,قرية عزاب,قعطبة
فاطمة,حسن,أحمد,أنثى,772345678,2011-03-20,قرية عزاب,قعطبة`;

  const downloadTemplate = () => {
    const blob = new Blob([csvTemplate], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'نموذج_استيراد_الطلاب.csv';
    a.click();
  };

  return (
    <div>
      <div className="page-title">📂 استيراد بيانات الطلاب</div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Upload Panel */}
        <div className="lg:col-span-1 space-y-4">
          <div className="school-card">
            <div className="section-header -mx-6 -mt-6 mb-6 px-6 py-4 rounded-t-xl">
              <h3 className="font-bold text-white">⚙️ إعدادات الاستيراد</h3>
            </div>
            <div className="space-y-4">
              <div>
                <label className="form-label">الصف الافتراضي *</label>
                <select value={defaultGradeId} onChange={e => setDefaultGradeId(e.target.value)} className="form-input">
                  <option value="">-- اختر الصف --</option>
                  {grades.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}
                </select>
              </div>
              <div>
                <label className="form-label">الشعبة الافتراضية *</label>
                <select value={defaultSectionId} onChange={e => setDefaultSectionId(e.target.value)} className="form-input">
                  <option value="">-- اختر الشعبة --</option>
                  {sections.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>
              <div
                className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center cursor-pointer hover:border-blue-400 hover:bg-blue-50 transition-all"
                onClick={() => fileRef.current?.click()}
              >
                <p className="text-4xl mb-3">📂</p>
                <p className="font-semibold text-gray-700">اضغط لرفع الملف</p>
                <p className="text-xs text-gray-400 mt-1">CSV أو TXT</p>
              </div>
              <input ref={fileRef} type="file" accept=".csv,.txt" onChange={handleFileChange} className="hidden" />
              <button onClick={downloadTemplate} className="w-full btn-secondary text-sm">
                📥 تحميل نموذج CSV
              </button>
            </div>
          </div>

          <div className="school-card bg-amber-50 border-amber-200">
            <h4 className="font-bold text-amber-800 mb-3">📌 تعليمات</h4>
            <ul className="text-sm text-amber-700 space-y-1.5 list-disc list-inside">
              <li>رفع ملف CSV أو TXT</li>
              <li>أول صف يجب أن يكون عناوين الأعمدة</li>
              <li>الأعمدة الإلزامية: الاسم الأول</li>
              <li>حمّل النموذج للتعرف على الصيغة الصحيحة</li>
              <li>بعد المراجعة، اضغط "استيراد الآن"</li>
            </ul>
          </div>
        </div>

        {/* Preview */}
        <div className="lg:col-span-2">
          {errors.length > 0 && (
            <div className="mb-4 bg-red-50 border border-red-200 rounded-xl p-4">
              <h4 className="font-bold text-red-700 mb-2">⚠️ تحذيرات ({errors.length})</h4>
              <ul className="text-sm text-red-600 space-y-1">
                {errors.slice(0, 5).map((e, i) => <li key={i}>• {e}</li>)}
                {errors.length > 5 && <li className="text-gray-500">...و{errors.length - 5} خطأ آخر</li>}
              </ul>
            </div>
          )}

          {imported > 0 && (
            <div className="mb-4 bg-green-50 border border-green-300 rounded-xl p-4">
              <p className="font-bold text-green-700">✅ تم استيراد {imported} طالب بنجاح!</p>
              <button onClick={() => navigate('/students')} className="mt-2 btn-success text-sm">عرض قائمة الطلاب</button>
            </div>
          )}

          {preview.length > 0 ? (
            <div className="school-card overflow-hidden p-0">
              <div className="flex items-center justify-between p-4 border-b">
                <h3 className="font-bold text-[#0f2744]">معاينة البيانات ({preview.length} طالب)</h3>
                <button onClick={handleImport} disabled={loading} className="btn-success">
                  {loading ? '⏳ جاري الاستيراد...' : '🚀 استيراد الآن'}
                </button>
              </div>
              <div className="overflow-x-auto max-h-[500px] overflow-y-auto">
                <table className="w-full text-sm">
                  <thead className="sticky top-0">
                    <tr className="table-header">
                      <th className="px-3 py-3 text-right">#</th>
                      <th className="px-3 py-3 text-right">الاسم الأول</th>
                      <th className="px-3 py-3 text-right">الاسم الأخير</th>
                      <th className="px-3 py-3 text-right">اسم الأب</th>
                      <th className="px-3 py-3 text-right">الجنس</th>
                      <th className="px-3 py-3 text-right">الهاتف</th>
                    </tr>
                  </thead>
                  <tbody>
                    {preview.map((row, i) => (
                      <tr key={i} className={i % 2 === 0 ? 'table-row-even' : 'table-row-odd'}>
                        <td className="px-3 py-2 text-gray-500">{i + 1}</td>
                        <td className="px-3 py-2 font-semibold">{row.firstName}</td>
                        <td className="px-3 py-2">{row.lastName}</td>
                        <td className="px-3 py-2">{row.fatherName}</td>
                        <td className="px-3 py-2"><span className={`px-2 py-0.5 rounded-full text-xs ${row.gender === 'male' ? 'bg-blue-100 text-blue-700' : 'bg-pink-100 text-pink-700'}`}>{row.gender === 'male' ? 'ذكر' : 'أنثى'}</span></td>
                        <td className="px-3 py-2">{row.phone}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className="school-card text-center py-16 text-gray-400">
              <p className="text-6xl mb-4">📂</p>
              <p className="text-xl font-semibold text-gray-500">رفع ملف CSV</p>
              <p className="text-sm mt-2">ارفع ملف CSV لمعاينة البيانات قبل الاستيراد</p>
              <button onClick={downloadTemplate} className="mt-6 btn-primary">📥 تحميل النموذج أولاً</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default StudentImport;
