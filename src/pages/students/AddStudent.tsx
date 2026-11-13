import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { saveStudentDB, getGradesDB, getSectionsDB, uploadStudentPhoto } from '@/lib/db';
import { Grade, Section } from '@/types';
import { getTodayDate, calculateAge } from '@/lib/utils';
import { toast } from 'sonner';

const AddStudent: React.FC = () => {
  const navigate = useNavigate();
  const [grades, setGrades] = useState<Grade[]>([]);
  const [sections, setSections] = useState<Section[]>([]);
  const [loading, setLoading] = useState(false);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState('');
  const photoRef = useRef<HTMLInputElement>(null);
  const [saved, setSaved] = useState(false);
  const [lastRegNo, setLastRegNo] = useState('');

  const emptyForm = {
    firstName: '', lastName: '', fatherName: '', motherName: '',
    gender: 'male' as const, dob: '', age: '', birthPlace: '',
    nationality: 'يمني', religion: 'إسلام',
    gradeId: '', sectionId: '',
    phone: '', email: '', address: '', city: '', district: '',
    previousSchool: '', previousSchoolAddress: '',
    fatherOccupation: '', motherOccupation: '',
    password: '',
  };
  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    Promise.all([getGradesDB(), getSectionsDB()]).then(([g, s]) => {
      setGrades(g);
      setSections(s);
    });
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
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
    if (file.size > 5 * 1024 * 1024) { toast.error('حجم الصورة يجب أن لا يتجاوز 5 ميجابايت'); return; }
    setPhotoFile(file);
    setPhotoPreview(URL.createObjectURL(file));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.firstName || !form.gradeId || !form.sectionId) {
      toast.error('الرجاء ملء الحقول الإلزامية: الاسم، الصف، الشعبة');
      return;
    }
    setLoading(true);
    try {
      const student = await saveStudentDB({
        ...form,
        year: new Date().getFullYear().toString(),
        profilePhoto: '',
      });
      // Upload photo if selected
      if (photoFile && student?.id) {
        try {
          const photoUrl = await uploadStudentPhoto(student.id, photoFile);
          // Update student with photo URL
          const { updateStudentDB } = await import('@/lib/db');
          await updateStudentDB({ ...student, profilePhoto: photoUrl });
        } catch (photoErr) {
          console.error('Photo upload error:', photoErr);
        }
      }
      setLastRegNo(student?.regNo || '');
      setSaved(true);
      toast.success(`✅ تم تسجيل الطالب! رقمه الأكاديمي: ${student?.regNo}`);
      setForm(emptyForm);
      setPhotoFile(null);
      setPhotoPreview('');
      setTimeout(() => setSaved(false), 5000);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'خطأ غير معروف';
      toast.error('خطأ في الحفظ: ' + msg);
      console.error('Save student error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="page-title">➕ إضافة طالب جديد</div>

      {saved && (
        <div className="mb-4 bg-green-50 border-2 border-green-400 text-green-800 px-5 py-4 rounded-xl font-semibold flex items-center justify-between">
          <span>✅ تم حفظ الطالب بنجاح! رقم القيد الأكاديمي: <strong className="text-blue-700 font-black font-mono text-lg">{lastRegNo}</strong></span>
          <button onClick={() => setSaved(false)} className="text-green-600 hover:text-green-800">✕</button>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        {/* Profile Photo */}
        <div className="school-card">
          <div className="section-header -mx-6 -mt-6 mb-6 px-6 py-4 rounded-t-xl">
            <h3 className="font-bold text-white">📷 صورة الملف الشخصي</h3>
          </div>
          <div className="flex items-center gap-6">
            <div
              className="w-24 h-24 rounded-2xl border-2 border-dashed border-gray-300 flex items-center justify-center overflow-hidden cursor-pointer hover:border-blue-400 transition-colors bg-gray-50"
              onClick={() => photoRef.current?.click()}
            >
              {photoPreview ? (
                <img src={photoPreview} alt="صورة الطالب" className="w-full h-full object-cover" />
              ) : (
                <div className="text-center">
                  <p className="text-3xl mb-1">👤</p>
                  <p className="text-xs text-gray-400">رفع صورة</p>
                </div>
              )}
            </div>
            <input ref={photoRef} type="file" accept="image/*" onChange={handlePhotoChange} className="hidden" />
            <div>
              <button type="button" onClick={() => photoRef.current?.click()} className="btn-secondary text-sm">
                📷 اختيار صورة
              </button>
              <p className="text-xs text-gray-400 mt-2">الحد الأقصى: 5 ميجابايت | PNG, JPG, JPEG</p>
              {photoPreview && (
                <button type="button" onClick={() => { setPhotoFile(null); setPhotoPreview(''); }} className="text-red-500 text-xs mt-1 hover:underline">
                  🗑️ حذف الصورة
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Academic Info */}
        <div className="school-card">
          <div className="section-header -mx-6 -mt-6 mb-6 px-6 py-4 rounded-t-xl">
            <h3 className="font-bold text-white">📋 المعلومات الأكاديمية</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="form-label">الصف الدراسي *</label>
              <select name="gradeId" value={form.gradeId} onChange={handleChange} className="form-input" required>
                <option value="">-- اختر الصف --</option>
                {grades.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}
              </select>
            </div>
            <div>
              <label className="form-label">الشعبة *</label>
              <select name="sectionId" value={form.sectionId} onChange={handleChange} className="form-input" required>
                <option value="">-- اختر الشعبة --</option>
                {sections.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
            <div>
              <label className="form-label">البريد الإلكتروني للطالب</label>
              <input type="email" name="email" value={form.email} onChange={handleChange} className="form-input" placeholder="بريد الطالب (اختياري)" dir="ltr" />
              <p className="text-xs text-gray-400 mt-1">سيُستخدم لإرسال الرقم الأكاديمي تلقائياً</p>
            </div>
            <div>
              <label className="form-label">الرقم السري للطالب</label>
              <input type="text" name="password" value={form.password} onChange={handleChange} className="form-input" placeholder="رقم سري للطالب للدخول لملفه" />
            </div>
          </div>
        </div>

        {/* Personal Info */}
        <div className="school-card">
          <div className="section-header -mx-6 -mt-6 mb-6 px-6 py-4 rounded-t-xl">
            <h3 className="font-bold text-white">👤 المعلومات الشخصية</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="form-label">الاسم الأول *</label>
              <input type="text" name="firstName" value={form.firstName} onChange={handleChange} className="form-input" placeholder="الاسم الأول" required />
            </div>
            <div>
              <label className="form-label">الاسم الأخير (اللقب)</label>
              <input type="text" name="lastName" value={form.lastName} onChange={handleChange} className="form-input" placeholder="الاسم الأخير" />
            </div>
            <div>
              <label className="form-label">الجنس</label>
              <select name="gender" value={form.gender} onChange={handleChange} className="form-input">
                <option value="male">ذكر</option>
                <option value="female">أنثى</option>
              </select>
            </div>
            <div>
              <label className="form-label">تاريخ الميلاد</label>
              <input type="date" name="dob" value={form.dob} onChange={handleChange} className="form-input" />
            </div>
            <div>
              <label className="form-label">العمر (تلقائي)</label>
              <input type="text" name="age" value={form.age} onChange={handleChange} className="form-input auto-field" placeholder="يُحسب تلقائياً" />
            </div>
            <div>
              <label className="form-label">مكان الميلاد</label>
              <input type="text" name="birthPlace" value={form.birthPlace} onChange={handleChange} className="form-input" />
            </div>
            <div>
              <label className="form-label">اسم الأب</label>
              <input type="text" name="fatherName" value={form.fatherName} onChange={handleChange} className="form-input" />
            </div>
            <div>
              <label className="form-label">اسم الأم</label>
              <input type="text" name="motherName" value={form.motherName} onChange={handleChange} className="form-input" />
            </div>
            <div>
              <label className="form-label">الجنسية</label>
              <input type="text" name="nationality" value={form.nationality} onChange={handleChange} className="form-input" />
            </div>
            <div>
              <label className="form-label">الديانة</label>
              <input type="text" name="religion" value={form.religion} onChange={handleChange} className="form-input" />
            </div>
          </div>
        </div>

        {/* Contact Info */}
        <div className="school-card">
          <div className="section-header -mx-6 -mt-6 mb-6 px-6 py-4 rounded-t-xl">
            <h3 className="font-bold text-white">📞 معلومات الاتصال والأخرى</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="form-label">رقم الهاتف</label>
              <input type="tel" name="phone" value={form.phone} onChange={handleChange} className="form-input" dir="ltr" />
            </div>
            <div>
              <label className="form-label">العنوان</label>
              <input type="text" name="address" value={form.address} onChange={handleChange} className="form-input" />
            </div>
            <div>
              <label className="form-label">المدينة</label>
              <input type="text" name="city" value={form.city} onChange={handleChange} className="form-input" />
            </div>
            <div>
              <label className="form-label">الحي</label>
              <input type="text" name="district" value={form.district} onChange={handleChange} className="form-input" />
            </div>
            <div>
              <label className="form-label">المدرسة السابقة</label>
              <input type="text" name="previousSchool" value={form.previousSchool} onChange={handleChange} className="form-input" />
            </div>
            <div>
              <label className="form-label">عنوان المدرسة السابقة</label>
              <input type="text" name="previousSchoolAddress" value={form.previousSchoolAddress} onChange={handleChange} className="form-input" />
            </div>
            <div>
              <label className="form-label">مهنة الأب</label>
              <input type="text" name="fatherOccupation" value={form.fatherOccupation} onChange={handleChange} className="form-input" />
            </div>
            <div>
              <label className="form-label">مهنة الأم</label>
              <input type="text" name="motherOccupation" value={form.motherOccupation} onChange={handleChange} className="form-input" />
            </div>
          </div>
        </div>

        <div className="flex gap-3 justify-end">
          <button type="button" onClick={() => setForm(emptyForm)} className="btn-secondary">
            🗑️ مسح الحقول
          </button>
          <button type="button" onClick={() => navigate('/students')} className="btn-danger">
            ✖ إلغاء
          </button>
          <button type="submit" disabled={loading} className="btn-success text-base px-8">
            {loading ? '⏳ جاري الحفظ...' : '💾 حفظ البيانات'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AddStudent;
