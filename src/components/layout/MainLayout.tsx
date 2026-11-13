import React, { useState } from 'react';
import Sidebar from './Sidebar';
import { getTodayDisplay } from '@/lib/utils';
import { useAuth } from '@/hooks/useAuth';
import { SCHOOL_FULL_NAME } from '@/constants';
import { useNavigate } from 'react-router-dom';

interface MainLayoutProps {
  children: React.ReactNode;
}

const MainLayout: React.FC<MainLayoutProps> = ({ children }) => {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="flex min-h-screen bg-gray-50" dir="rtl">
      <Sidebar
        collapsed={collapsed}
        onToggle={() => setCollapsed(!collapsed)}
        onLogout={logout}
        user={user}
        mobileOpen={mobileOpen}
        onMobileClose={() => setMobileOpen(false)}
      />

      {/* Main Content - shifts based on sidebar */}
      <div
        className={`flex-1 flex flex-col min-h-screen transition-all duration-300 ${collapsed ? 'lg:mr-16' : 'lg:mr-64'} mr-0`}
        style={{ minWidth: 0 }}
      >
        {/* Top Header */}
        <header className="bg-white border-b border-gray-200 px-4 md:px-6 py-3 flex items-center justify-between shadow-sm sticky top-0 z-30">
          {/* Hamburger for mobile */}
          <button
            className="lg:hidden p-2 rounded-lg text-gray-600 hover:bg-gray-100 transition-colors"
            onClick={() => setMobileOpen(true)}
          >
            <div className="space-y-1.5">
              <div className="w-5 h-0.5 bg-gray-600" />
              <div className="w-5 h-0.5 bg-gray-600" />
              <div className="w-5 h-0.5 bg-gray-600" />
            </div>
          </button>

          {/* School Name */}
          <div className="flex-1 mx-4">
            <h1 className="text-sm md:text-base font-bold text-[#0f2744] leading-tight">{SCHOOL_FULL_NAME}</h1>
            <p className="text-xs text-gray-400 hidden sm:block">نظام الإدارة الذكي</p>
          </div>

          {/* Right side */}
          <div className="flex items-center gap-3">
            <div className="hidden md:flex flex-col items-end">
              <p className="text-xs text-gray-500">{getTodayDisplay()}</p>
              <p className="text-xs text-green-600 font-semibold flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-green-500 inline-block" />
                متصل
              </p>
            </div>

            {/* User Avatar */}
            <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigate('/achievements')}>
              <div className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm shadow ${user?.role === 'admin' ? 'bg-amber-400 text-[#0f2744]' : 'bg-[#0f2744] text-white'}`}>
                {user?.name?.charAt(0) || 'م'}
              </div>
              <div className="hidden sm:block">
                <p className="text-xs font-semibold text-gray-700 max-w-[100px] truncate">{user?.name}</p>
                <p className="text-xs text-gray-400">{user?.role === 'admin' ? '👑 مالك' : '👤 مستخدم'}</p>
              </div>
            </div>

            {/* Notification bell */}
            <button className="relative p-2 text-gray-400 hover:text-[#0f2744] transition-colors" onClick={() => navigate('/requests')}>
              <span className="text-lg">🔔</span>
            </button>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 md:p-6 overflow-auto">
          <div className="animate-fade-in max-w-screen-xl mx-auto">
            {children}
          </div>
        </main>

        {/* Footer */}
        <footer className="bg-[#0f2744] text-center py-2.5 px-4">
          <p className="text-blue-300 text-xs">
            © {new Date().getFullYear()} {SCHOOL_FULL_NAME} — تصميم وبرمجة: <span className="text-amber-400 font-semibold">خالد سلمان</span> • متخصص ذكاء اصطناعي
          </p>
        </footer>
      </div>
    </div>
  );
};

export default MainLayout;
