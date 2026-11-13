import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, useSearchParams } from 'react-router-dom';
import { Toaster } from 'sonner';
import { AuthProvider, useAuth } from '@/hooks/useAuth';

import HomePage from '@/pages/HomePage';
import Login from '@/pages/Login';
import MainLayout from '@/components/layout/MainLayout';
import Dashboard from '@/pages/Dashboard';
import StudentPortal from '@/pages/StudentPortal';
import NewsFeed from '@/pages/news/NewsFeed';
import Analytics from '@/pages/analytics/Analytics';
import StudentList from '@/pages/students/StudentList';
import AddStudent from '@/pages/students/AddStudent';
import EditStudent from '@/pages/students/EditStudent';
import StudentRecord from '@/pages/students/StudentRecord';
import StudentImport from '@/pages/students/StudentImport';
import FeesList from '@/pages/fees/FeesList';
import AddFee from '@/pages/fees/AddFee';
import MarksList from '@/pages/marks/MarksList';
import AddMark from '@/pages/marks/AddMark';
import StudentMarksReport from '@/pages/marks/StudentMarksReport';
import Certificate from '@/pages/marks/Certificate';
import Attendance from '@/pages/attendance/Attendance';
import Library from '@/pages/library/Library';
import Search from '@/pages/search/Search';
import Reports from '@/pages/reports/Reports';
import Settings from '@/pages/settings/Settings';
import Tools from '@/pages/tools/Tools';
import QRPage from '@/pages/tools/QRPage';
import AIAssistant from '@/pages/ai/AIAssistant';
import Achievements from '@/pages/achievements/Achievements';
import Requests from '@/pages/requests/Requests';
import CommunityChat from '@/pages/community/CommunityChat';

const StudentPortalRouter: React.FC = () => {
  const [params] = useSearchParams();
  return <StudentPortal key={params.get('reg') || 'portal'} />;
};

const LoadingScreen = () => (
  <div className="min-h-screen flex items-center justify-center bg-[#0f2744]" dir="rtl">
    <div className="text-center">
      <div className="w-16 h-16 bg-amber-400 rounded-2xl flex items-center justify-center text-[#0f2744] font-black text-3xl mx-auto mb-4 shadow-lg animate-pulse">إ</div>
      <div className="w-8 h-8 border-4 border-amber-400/30 border-t-amber-400 rounded-full animate-spin mx-auto mb-4" />
      <p className="text-white font-semibold">جاري التحقق...</p>
      <p className="text-blue-300 text-sm mt-1">مدرسة الإخلاص عزاب</p>
    </div>
  </div>
);

const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <LoadingScreen />;
  return user ? <>{children}</> : <Navigate to="/login" replace />;
};

const W = ({ children }: { children: React.ReactNode }) => (
  <ProtectedRoute><MainLayout>{children}</MainLayout></ProtectedRoute>
);

const App: React.FC = () => {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster position="top-center" richColors expand={false} closeButton />
        <Routes>
          {/* ── Public ── */}
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<Login />} />
          <Route path="/student" element={<StudentPortalRouter />} />
          <Route path="/news" element={<NewsFeed isAdmin={false} />} />

          {/* ── Protected Admin ── */}
          <Route path="/dashboard" element={<W><Dashboard /></W>} />

          {/* Students */}
          <Route path="/students" element={<W><StudentList /></W>} />
          <Route path="/students/add" element={<W><AddStudent /></W>} />
          <Route path="/students/edit" element={<W><EditStudent /></W>} />
          <Route path="/students/record" element={<W><StudentRecord /></W>} />
          <Route path="/students/import" element={<W><StudentImport /></W>} />

          {/* Fees */}
          <Route path="/fees" element={<W><FeesList /></W>} />
          <Route path="/fees/add" element={<W><AddFee /></W>} />

          {/* Marks */}
          <Route path="/marks" element={<W><MarksList /></W>} />
          <Route path="/marks/add" element={<W><AddMark /></W>} />
          <Route path="/marks/report" element={<W><StudentMarksReport /></W>} />
          <Route path="/marks/certificate" element={<W><Certificate /></W>} />

          {/* Operations */}
          <Route path="/attendance" element={<W><Attendance /></W>} />
          <Route path="/library" element={<W><Library /></W>} />
          <Route path="/search" element={<W><Search /></W>} />
          <Route path="/reports" element={<W><Reports /></W>} />
          <Route path="/requests" element={<W><Requests /></W>} />

          {/* News (Admin) */}
          <Route path="/news/admin" element={<W><NewsFeed isAdmin={true} /></W>} />

          {/* Analytics */}
          <Route path="/analytics" element={<W><Analytics /></W>} />

          {/* Tools & AI */}
          <Route path="/tools" element={<W><Tools /></W>} />
          <Route path="/tools/qr" element={<W><QRPage /></W>} />
          <Route path="/ai" element={<W><AIAssistant /></W>} />

          {/* Community */}
          <Route path="/community" element={<CommunityChat />} />

          {/* Settings & Info */}
          <Route path="/settings" element={<W><Settings /></W>} />
          <Route path="/achievements" element={<W><Achievements /></W>} />

          {/* 404 */}
          <Route path="*" element={
            <div className="min-h-screen flex items-center justify-center text-center bg-[#0a1528]" dir="rtl">
              <div>
                <div className="w-20 h-20 bg-amber-400 rounded-2xl flex items-center justify-center text-[#0f2744] font-black text-4xl mx-auto mb-6">إ</div>
                <h1 className="text-4xl font-black text-white mb-2">404</h1>
                <p className="text-blue-300 text-lg mb-6">الصفحة غير موجودة</p>
                <div className="flex gap-3 justify-center flex-wrap">
                  <a href="/" className="bg-amber-400 text-[#0f2744] px-8 py-3 rounded-xl font-black hover:bg-amber-300">🏠 الرئيسية</a>
                  <a href="/login" className="bg-white/10 border border-white/20 text-white px-8 py-3 rounded-xl font-bold hover:bg-white/20">👑 الإدارة</a>
                  <a href="/student" className="bg-green-500/20 border border-green-500/40 text-green-300 px-8 py-3 rounded-xl font-bold hover:bg-green-500/30">🎓 الطلاب</a>
                </div>
              </div>
            </div>
          } />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
};

export default App;
