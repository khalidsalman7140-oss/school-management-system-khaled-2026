import React, { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useEffect } from 'react';
import { getStudentsDB, getGradesDB, getSectionsDB } from '@/lib/db';
import { toast } from 'sonner';

interface Request {
  id: string;
  student_id: string | null;
  request_type: string;
  title: string;
  description: string;
  status: string;
  admin_response: string | null;
  created_at: string;
  studentName?: string;
}

const Requests: React.FC = () => {
  const [requests, setRequests] = useState<Request[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Request | null>(null);
  const [response, setResponse] = useState('');
  const [students, setStudents] = useState<{ id: string; firstName: string; lastName: string; regNo: string }[]>([]);

  const load = async () => {
    setLoading(true);
    const { data } = await supabase.from('student_requests').select('*').order('created_at', { ascending: false });
    const studentList = await getStudentsDB();
    setStudents(studentList);
    if (data) {
      setRequests(data.map(r => ({
        ...r,
        studentName: studentList.find(s => s.id === r.student_id)
          ? `${studentList.find(s => s.id === r.student_id)!.firstName} ${studentList.find(s => s.id === r.student_id)!.lastName}`
          : '-',
      })));
    }
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const handleRespond = async (id: string, status: string) => {
    const { error } = await supabase
      .from('student_requests')
      .update({ status, admin_response: response, updated_at: new Date().toISOString() })
      .eq('id', id);
    if (error) { toast.error('خطأ في الرد'); return; }
    toast.success('✅ تم الرد على الطلب');
    setSelected(null);
    setResponse('');
    load();
  };

  const statusLabel = (s: string) => {
    const map: Record<string, { label: string; color: string }> = {
      pending: { label: 'معلق', color: 'bg-amber-100 text-amber-700' },
      in_review: { label: 'قيد المراجعة', color: 'bg-blue-100 text-blue-700' },
      resolved: { label: 'تم الحل', color: 'bg-green-100 text-green-700' },
      rejected: { label: 'مرفوض', color: 'bg-red-100 text-red-700' },
    };
    return map[s] || { label: s, color: 'bg-gray-100 text-gray-600' };
  };

  const typeLabel = (t: string) => {
    const map: Record<string, string> = {
      complaint: 'شكوى',
      correction: 'تصحيح بيانات',
      certificate: 'طلب شهادة',
      exemption: 'إعفاء من رسوم',
      transfer: 'طلب نقل',
      other: 'طلب آخر',
    };
    return map[t] || t;
  };

  const pending = requests.filter(r => r.status === 'pending').length;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div className="page-title mb-0 flex items-center gap-3">
          📋 الطلبات والشكاوى
          {pending > 0 && (
            <span className="bg-red-500 text-white text-xs px-2 py-0.5 rounded-full font-bold">{pending} معلّق</span>
          )}
        </div>
        <button onClick={load} className="btn-secondary text-sm">🔄 تحديث</button>
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <div className="w-10 h-10 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin" />
        </div>
      ) : requests.length === 0 ? (
        <div className="text-center py-16 text-gray-400 bg-white rounded-xl border border-gray-100">
          <p className="text-4xl mb-2">📭</p>
          <p>لا توجد طلبات أو شكاوى</p>
        </div>
      ) : (
        <div className="space-y-3">
          {requests.map(r => {
            const st = statusLabel(r.status);
            return (
              <div key={r.id} className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 flex flex-col md:flex-row gap-4 items-start md:items-center">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${st.color}`}>{st.label}</span>
                    <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">{typeLabel(r.request_type)}</span>
                    <span className="text-xs text-gray-400">{new Date(r.created_at).toLocaleDateString('ar-YE')}</span>
                  </div>
                  <p className="font-bold text-[#0f2744] text-sm">{r.title}</p>
                  <p className="text-xs text-gray-500 mt-0.5">الطالب: <span className="font-semibold text-gray-700">{r.studentName}</span></p>
                  <p className="text-xs text-gray-600 mt-1 line-clamp-2">{r.description}</p>
                  {r.admin_response && (
                    <p className="text-xs text-green-700 mt-1 bg-green-50 px-2 py-1 rounded">رد الإدارة: {r.admin_response}</p>
                  )}
                </div>
                {r.status === 'pending' && (
                  <button
                    onClick={() => { setSelected(r); setResponse(''); }}
                    className="btn-primary text-xs whitespace-nowrap flex-shrink-0"
                  >
                    ✍️ الرد
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Response Modal */}
      {selected && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" dir="rtl">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg p-6">
            <h3 className="font-black text-[#0f2744] text-lg mb-2">✍️ الرد على الطلب</h3>
            <p className="text-sm text-gray-600 mb-1"><strong>العنوان:</strong> {selected.title}</p>
            <p className="text-sm text-gray-600 mb-4"><strong>التفاصيل:</strong> {selected.description}</p>
            <textarea
              value={response}
              onChange={e => setResponse(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm h-24 resize-none mb-4"
              placeholder="اكتب ردك هنا..."
            />
            <div className="flex gap-2 justify-end flex-wrap">
              <button onClick={() => setSelected(null)} className="btn-secondary text-sm">إلغاء</button>
              <button onClick={() => handleRespond(selected.id, 'rejected')} className="btn-danger text-sm">❌ رفض</button>
              <button onClick={() => handleRespond(selected.id, 'in_review')} className="btn-warning text-sm">🔍 قيد المراجعة</button>
              <button onClick={() => handleRespond(selected.id, 'resolved')} className="btn-success text-sm">✅ حل</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Requests;
