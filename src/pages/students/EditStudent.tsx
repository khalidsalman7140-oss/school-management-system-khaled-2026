import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { getStudentsDB, getGradesDB, getSectionsDB, updateStudentDB, uploadStudentPhoto } from '@/lib/db';
import { Student, Grade, Section } from '@/types';
import { calculateAge } from '@/lib/utils';
import { toast } from 'sonner';

const EditStudent: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [grades, setGrades] = useState<Grade[]>([]);
  const [sections, setSections] = useState<Section[]>([]);
  const [searchKey, setSearchKey] = useState(searchParams.get('reg') || '');
  const [student, setStudent] = useState<Student | null>(null);
  const [form, setForm] = useState<Partial<Student>>({});
  const [loading, setLoading] = useState(false);
  const [photoPreview, setPhotoPreview] = useState('');
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const photoRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    Promise.all([getGradesDB(), getSectionsDB()]).then(([g, s]) => {
      setGrades(g);
      setSections(s);
    });
    if (searchKey) handleSearch(searchKey);
  }, []);

  const handleSearch = async (key: string) => {
    setLoading(true);
    const students = await getStudentsDB();
    const found = students.find(s => s.regNo === key || s.rollNo === key);
    if (found) {
      setStudent(found);
      setForm({ ...found });
      setPhotoPreview(found.profilePhoto || '');
    } else {
      toast.error('لم يتم العثور على الطالب');
      setStudent(null);
    }
    setLoading(false);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setForm(prev => {
      const updated = { ...prev, [name]: value };
      if (name === 'dob' && value) updated.age = String(calculateAge(value));
      return updated;
    });
  };

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoFile(file);
    setPhotoPreview(URL.createObjectURL(file));
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!student) return;
    setLoading(true);
    try {
      let photoUrl = form.profilePhoto || student.profilePhoto || '';
      if (photoFile) {
        photoUrl = await uploadStudentPhoto(student.id, photoFile);
      }
      await updateStudentDB({ ...student, ...form, profilePhoto: photoUrl } as Student);
      toast.success('✅ تم تحديث بيانات الطالب بنجاح!');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'خطأ';
      toast.error('خطأ في التحديث: ' + msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="page-title">✏️ تعديل بيانات الطالب</div>

      {/* Search */}
      <div className="school-card mb-6">
        <h3 className="font-bold text-[#0f2744] mb-4">🔍 البحث عن الطالب</h3>
        <div className="flex gap-3 items-end">
          <div className="flex-1">
            <label className="form-label">رقم القيد الأكاديمي أو رقم الكشف</label>
            <input type="text" value={searchKey} onChange={e => setSearchKey(e.target.value)} className="form-input" placeholder="أدخل رقم القيد أو رقم الكشف" onKeyDown={e => e.key === 'Enter' && handleSearch(searchKey)} />
          </div>
          <button onClick={() => handleSearch(searchKey)} disabled={loading} className="btn-primary">
            {loading ? '⏳' : '🔍'} بحث
          </button>
        </div>
      </div>

      {student && (
        <form onSubmit={handleUpdate} className="space-y-6">
          {/* Fixed Info */}
          <div className="school-card bg-blue-50 border-blue-200">
            <div className="flex items-center gap-4">
              <div
                className="w-20 h-20 rounded-xl overflow-hidden border-2 border-blue-300 cursor-pointer hover:opacity-80 transition-opacity"
                onClick={() => photoRef.current?.click()}
              >
                {photoPreview ? (
                  <img src={photoPreview} alt="صورة" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full bg-[#0f2744] flex items-center justify-center text-white font-black text-2xl">
                    {student.firstName?.charAt(0)}
                  </div>
                )}
              </div>
              <input ref={photoRef} type="file" accept="image/*" onChange={handlePhotoChange} className="hidden" />
              <div>
                <p className="font-black text-[#0f2744] text-lg">{student.firstName} {student.lastName}</p>
                <div className="flex flex-wrap gap-2 mt-1">
                  <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded-full font-mono">رقم القيد: {student.regNo}</span>
                  <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-full">رقم الكشف: {student.rollNo}</span>
                </div>
                <button type="button" onClick={() => photoRef.current?.click()} className="mt-2 text-xs text-blue-600 hover:underline">📷 تغيير الصورة</button>
              </div>
            </div>
          </div>

          <div className="school-card">
            <div className="section-header -mx-6 -mt-6 mb-6 px-6 py-4 rounded-t-xl">
              <h3 className="font-bold text-white">✏️ الحقول القابلة للتعديل</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[
                { name: 'firstName', label: 'الاسم الأول', type: 'text' },
                { name: 'lastName', label: 'الاسم الأخير', type: 'text' },
                { name: 'fatherName', label: 'اسم الأب', type: 'text' },
                { name: 'motherName', label: 'اسم الأم', type: 'text' },
                { name: 'dob', label: 'تاريخ الميلاد', type: 'date' },
                { name: 'age', label: 'العمر', type: 'text' },
                { name: 'birthPlace', label: 'مكان الميلاد', type: 'text' },
                { name: 'nationality', label: 'الجنسية', type: 'text' },
                { name: 'religion', label: 'الديانة', type: 'text' },
                { name: 'phone', label: 'رقم الهاتف', type: 'tel' },
                { name: 'email', label: 'البريد الإلكتروني', type: 'email' },
                { name: 'address', label: 'العنوان', type: 'text' },
                { name: 'password', label: 'الرقم السري', type: 'text' },
              ].map(field => (
                <div key={field.name}>
                  <label className="form-label">{field.label}</label>
                  <input type={field.type} name={field.name} value={(form as Record<string, unknown>)[field.name] as string || ''} onChange={handleChange} className="form-input" dir={['phone', 'email'].includes(field.name) ? 'ltr' : 'rtl'} />
                </div>
              ))}
              <div>
                <label className="form-label">الجنس</label>
                <select name="gender" value={form.gender || 'male'} onChange={handleChange} className="form-input">
                  <option value="male">ذكر</option>
                  <option value="female">أنثى</option>
                </select>
              </div>
              <div>
                <label className="form-label">الصف الدراسي</label>
                <select name="gradeId" value={form.gradeId || ''} onChange={handleChange} className="form-input">
                  <option value="">-- اختر --</option>
                  {grades.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}
                </select>
              </div>
              <div>
                <label className="form-label">الشعبة</label>
                <select name="sectionId" value={form.sectionId || ''} onChange={handleChange} className="form-input">
                  <option value="">-- اختر --</option>
                  {sections.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>
            </div>
          </div>

          <div className="flex gap-3 justify-end">
            <button type="button" onClick={() => navigate('/students')} className="btn-danger">✖ إلغاء</button>
            <button type="submit" disabled={loading} className="btn-success px-8">
              {loading ? '⏳ جاري الحفظ...' : '💾 حفظ التعديلات'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
};

export default EditStudent;
