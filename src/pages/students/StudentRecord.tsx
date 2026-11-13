import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { getStudentsDB, getGradesDB, getSectionsDB } from '@/lib/db';
import { Student, Grade, Section } from '@/types';
import { formatDate } from '@/lib/utils';

const StudentRecord: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [regNo, setRegNo] = useState(searchParams.get('reg') || '');
  const [student, setStudent] = useState<Student | null>(null);
  const [grades, setGrades] = useState<Grade[]>([]);
  const [sections, setSections] = useState<Section[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    Promise.all([getGradesDB(), getSectionsDB()]).then(([g, s]) => {
      setGrades(g); setSections(s);
    });
    if (regNo) handleView(regNo);
  }, []);

  const handleView = async (reg: string) => {
    setLoading(true);
    const students = await getStudentsDB();
    const found = students.find(s => s.regNo === reg);
    if (found) setStudent(found);
    else alert('لم يتم العثور على الطالب');
    setLoading(false);
  };

  const getGradeName = (id: string) => grades.find(g => g.id === id)?.name || '-';
  const getSectionName = (id: string) => sections.find(s => s.id === id)?.name || '-';

  const Field = ({ label, value }: { label: string; value?: string }) => (
    <div className="flex flex-col gap-1">
      <span className="text-xs text-gray-500 font-medium">{label}</span>
      <span className="text-sm font-semibold text-gray-800 bg-gray-50 px-3 py-2 rounded-lg border border-gray-100">
        {value || '-'}
      </span>
    </div>
  );

  return (
    <div>
      <div className="page-title">📋 سجل بيانات الطالب</div>

      <div className="school-card mb-6">
        <div className="flex gap-3 items-end">
          <div className="flex-1">
            <label className="form-label">رقم القيد الأكاديمي</label>
            <input type="text" value={regNo} onChange={e => setRegNo(e.target.value)} className="form-input" placeholder="أدخل الرقم الأكاديمي..." onKeyDown={e => e.key === 'Enter' && handleView(regNo)} />
          </div>
          <button onClick={() => handleView(regNo)} disabled={loading} className="btn-primary">{loading ? '⏳' : '👁️'} عرض</button>
          <button onClick={() => { setRegNo(''); setStudent(null); }} className="btn-secondary">🗑️ مسح</button>
          <button onClick={() => navigate('/students')} className="btn-danger">✖ إلغاء</button>
        </div>
      </div>

      {student && (
        <div className="school-card">
          <div className="section-header -mx-6 -mt-6 mb-6 px-6 py-5 rounded-t-xl">
            <div className="flex items-center gap-5">
              <div className="w-20 h-20 rounded-2xl overflow-hidden border-3 border-amber-400 shadow-lg flex-shrink-0">
                {student.profilePhoto ? (
                  <img src={student.profilePhoto} alt={student.firstName} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full bg-amber-400 flex items-center justify-center text-[#0f2744] font-black text-3xl">
                    {student.firstName?.charAt(0)}
                  </div>
                )}
              </div>
              <div>
                <h2 className="text-2xl font-black text-white">{student.firstName} {student.lastName}</h2>
                <div className="flex flex-wrap gap-2 mt-2">
                  <span className="bg-amber-400 text-[#0f2744] px-3 py-0.5 rounded-full text-sm font-black font-mono">
                    🎓 {student.regNo}
                  </span>
                  <span className="bg-white/20 text-white px-3 py-0.5 rounded-full text-sm">
                    كشف: {student.rollNo}
                  </span>
                  <span className="bg-green-400/80 text-white px-3 py-0.5 rounded-full text-sm font-semibold">
                    {getGradeName(student.gradeId)} • {getSectionName(student.sectionId)}
                  </span>
                  <span className={`px-3 py-0.5 rounded-full text-sm ${student.gender === 'male' ? 'bg-blue-400/80 text-white' : 'bg-pink-400/80 text-white'}`}>
                    {student.gender === 'male' ? '👦 ذكر' : '👧 أنثى'}
                  </span>
                </div>
              </div>
              <div className="mr-auto flex gap-2 no-print">
                <button onClick={() => navigate(`/students/edit?reg=${student.regNo}`)} className="bg-amber-400 text-[#0f2744] px-4 py-2 rounded-lg text-sm font-semibold hover:bg-amber-300 transition-colors">✏️ تعديل</button>
                <button onClick={() => window.print()} className="bg-white text-[#0f2744] px-4 py-2 rounded-lg text-sm font-semibold hover:bg-gray-100 transition-colors">🖨️ طباعة</button>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div>
              <h3 className="text-sm font-bold text-white bg-[#0f2744] px-4 py-2 rounded-lg mb-4 inline-block">👤 المعلومات الشخصية</h3>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
                <Field label="الاسم الأول" value={student.firstName} />
                <Field label="الاسم الأخير" value={student.lastName} />
                <Field label="اسم الأب" value={student.fatherName} />
                <Field label="اسم الأم" value={student.motherName} />
                <Field label="الجنس" value={student.gender === 'male' ? 'ذكر' : 'أنثى'} />
                <Field label="تاريخ الميلاد" value={student.dob ? formatDate(student.dob) : '-'} />
                <Field label="العمر" value={student.age ? `${student.age} سنة` : '-'} />
                <Field label="مكان الميلاد" value={student.birthPlace} />
                <Field label="الجنسية" value={student.nationality} />
                <Field label="الديانة" value={student.religion} />
              </div>
            </div>
            <div>
              <h3 className="text-sm font-bold text-white bg-green-700 px-4 py-2 rounded-lg mb-4 inline-block">🎓 المعلومات الأكاديمية</h3>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
                <Field label="رقم القيد الأكاديمي" value={student.regNo} />
                <Field label="رقم الكشف" value={student.rollNo} />
                <Field label="الصف الدراسي" value={getGradeName(student.gradeId)} />
                <Field label="الشعبة" value={getSectionName(student.sectionId)} />
                <Field label="المدرسة السابقة" value={student.previousSchool} />
              </div>
            </div>
            <div>
              <h3 className="text-sm font-bold text-white bg-amber-700 px-4 py-2 rounded-lg mb-4 inline-block">📞 معلومات الاتصال</h3>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
                <Field label="رقم الهاتف" value={student.phone} />
                <Field label="البريد الإلكتروني" value={student.email} />
                <Field label="العنوان" value={student.address} />
                <Field label="المدينة" value={student.city} />
                <Field label="الحي" value={student.district} />
                <Field label="مهنة الأب" value={student.fatherOccupation} />
                <Field label="مهنة الأم" value={student.motherOccupation} />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentRecord;
