import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getStudentsDB, deleteStudentDB, getGradesDB, getSectionsDB } from '@/lib/db';
import { Student, Grade, Section } from '@/types';
import { toast } from 'sonner';

const StudentList: React.FC = () => {
  const navigate = useNavigate();
  const [students, setStudents] = useState<Student[]>([]);
  const [grades, setGrades] = useState<Grade[]>([]);
  const [sections, setSections] = useState<Section[]>([]);
  const [search, setSearch] = useState('');
  const [gradeFilter, setGradeFilter] = useState('');
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    const [s, g, sec] = await Promise.all([getStudentsDB(), getGradesDB(), getSectionsDB()]);
    setStudents(s);
    setGrades(g);
    setSections(sec);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const filtered = students.filter(s => {
    const q = search.toLowerCase();
    const matchSearch = !q || `${s.firstName} ${s.lastName} ${s.regNo} ${s.rollNo} ${s.phone}`.toLowerCase().includes(q);
    const matchGrade = !gradeFilter || s.gradeId === gradeFilter;
    return matchSearch && matchGrade;
  });

  const getGradeName = (id: string) => grades.find(g => g.id === id)?.name || '-';
  const getSectionName = (id: string) => sections.find(s => s.id === id)?.name || '-';

  const handleDelete = async (id: string, name: string) => {
    if (!window.confirm(`هل تريد حذف الطالب: ${name}؟ سيتم حذف جميع بياناته.`)) return;
    try {
      await deleteStudentDB(id);
      toast.success('تم حذف الطالب بنجاح');
      load();
    } catch (err) {
      toast.error('خطأ في الحذف');
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div className="page-title mb-0">👥 قائمة الطلاب</div>
        <div className="flex gap-2">
          <button onClick={() => navigate('/students/import')} className="btn-secondary text-sm">📂 استيراد ملف</button>
          <button onClick={() => navigate('/students/add')} className="btn-success">➕ إضافة طالب</button>
        </div>
      </div>

      {/* Filters */}
      <div className="school-card mb-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2">
            <label className="form-label">🔍 بحث</label>
            <input type="text" value={search} onChange={e => setSearch(e.target.value)} className="form-input" placeholder="ابحث بالاسم، رقم القيد، رقم الهاتف..." />
          </div>
          <div>
            <label className="form-label">الصف الدراسي</label>
            <select value={gradeFilter} onChange={e => setGradeFilter(e.target.value)} className="form-input">
              <option value="">-- كل الصفوف --</option>
              {grades.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}
            </select>
          </div>
        </div>
        <div className="mt-3 flex items-center gap-4">
          <span className="text-sm text-gray-500">إجمالي: <strong className="text-[#0f2744]">{filtered.length}</strong> طالب</span>
          {(search || gradeFilter) && (
            <button onClick={() => { setSearch(''); setGradeFilter(''); }} className="text-xs text-red-500 hover:underline">مسح الفلتر</button>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="school-card overflow-hidden p-0">
        {loading ? (
          <div className="text-center py-16 text-gray-400">
            <div className="w-10 h-10 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto mb-4" />
            <p>جاري تحميل البيانات...</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="table-header">
                  <th className="px-3 py-3 text-right">#</th>
                  <th className="px-3 py-3 text-right">صورة</th>
                  <th className="px-3 py-3 text-right">رقم القيد</th>
                  <th className="px-3 py-3 text-right">رقم الكشف</th>
                  <th className="px-3 py-3 text-right">اسم الطالب</th>
                  <th className="px-3 py-3 text-right">الجنس</th>
                  <th className="px-3 py-3 text-right">الصف</th>
                  <th className="px-3 py-3 text-right">الشعبة</th>
                  <th className="px-3 py-3 text-right">رقم الهاتف</th>
                  <th className="px-3 py-3 text-center">إجراءات</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={10} className="text-center py-12 text-gray-400">
                      <p className="text-4xl mb-2">📭</p>
                      <p>لا يوجد طلاب{search ? ' بهذه المعايير' : ' مسجلون بعد'}</p>
                      {!search && (
                        <button onClick={() => navigate('/students/add')} className="mt-3 btn-primary text-xs">إضافة أول طالب</button>
                      )}
                    </td>
                  </tr>
                ) : (
                  filtered.map((s, i) => (
                    <tr key={s.id} className={i % 2 === 0 ? 'table-row-even' : 'table-row-odd'}>
                      <td className="px-3 py-2.5 text-gray-500 text-xs">{i + 1}</td>
                      <td className="px-3 py-2.5">
                        {s.profilePhoto ? (
                          <img src={s.profilePhoto} alt={s.firstName} className="w-8 h-8 rounded-full object-cover border-2 border-gray-200" />
                        ) : (
                          <div className="w-8 h-8 rounded-full bg-[#0f2744] flex items-center justify-center text-white text-xs font-bold">
                            {s.firstName?.charAt(0)}
                          </div>
                        )}
                      </td>
                      <td className="px-3 py-2.5 font-mono font-bold text-blue-700 text-xs">{s.regNo}</td>
                      <td className="px-3 py-2.5 font-semibold">{s.rollNo}</td>
                      <td className="px-3 py-2.5 font-semibold">{s.firstName} {s.lastName}</td>
                      <td className="px-3 py-2.5">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${s.gender === 'male' ? 'bg-blue-100 text-blue-700' : 'bg-pink-100 text-pink-700'}`}>
                          {s.gender === 'male' ? '👦 ذكر' : '👧 أنثى'}
                        </span>
                      </td>
                      <td className="px-3 py-2.5 text-xs">{getGradeName(s.gradeId)}</td>
                      <td className="px-3 py-2.5 text-xs">{getSectionName(s.sectionId)}</td>
                      <td className="px-3 py-2.5 dir-ltr text-left text-xs">{s.phone || '-'}</td>
                      <td className="px-3 py-2.5">
                        <div className="flex items-center justify-center gap-1">
                          <button onClick={() => navigate(`/students/record?reg=${s.regNo}`)} className="p-1.5 bg-blue-100 text-blue-700 rounded hover:bg-blue-200" title="عرض">👁️</button>
                          <button onClick={() => navigate(`/students/edit?reg=${s.regNo}`)} className="p-1.5 bg-amber-100 text-amber-700 rounded hover:bg-amber-200" title="تعديل">✏️</button>
                          <button onClick={() => handleDelete(s.id, `${s.firstName} ${s.lastName}`)} className="p-1.5 bg-red-100 text-red-700 rounded hover:bg-red-200" title="حذف">🗑️</button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default StudentList;
