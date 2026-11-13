import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { SCHOOL_NAME, DEVELOPER } from '@/constants';
import { User } from '@/types';

interface MenuItem {
  id: string;
  icon: string;
  label: string;
  path?: string;
  children?: { label: string; path: string; icon?: string }[];
}

const menuItems: MenuItem[] = [
  { id: 'dashboard', icon: '🏠', label: 'لوحة التحكم', path: '/dashboard' },
  {
    id: 'students', icon: '👤', label: 'الطلاب',
    children: [
      { label: 'قائمة الطلاب', path: '/students', icon: '📋' },
      { label: 'إضافة طالب', path: '/students/add', icon: '➕' },
      { label: 'تعديل بيانات', path: '/students/edit', icon: '✏️' },
      { label: 'سجل الطالب', path: '/students/record', icon: '📄' },
      { label: 'استيراد ملف', path: '/students/import', icon: '📂' },
    ]
  },
  {
    id: 'fees', icon: '💰', label: 'الحسابات والرسوم',
    children: [
      { label: 'كل الفواتير', path: '/fees', icon: '🧾' },
      { label: 'فاتورة جديدة', path: '/fees/add', icon: '➕' },
    ]
  },
  {
    id: 'marks', icon: '📊', label: 'الدرجات والنتائج',
    children: [
      { label: 'إدخال الدرجات', path: '/marks/add', icon: '📝' },
      { label: 'عرض النتائج', path: '/marks/report', icon: '📊' },
      { label: 'لوحة المحصلة', path: '/marks', icon: '📋' },
      { label: 'إصدار الشهادات', path: '/marks/certificate', icon: '🎓' },
    ]
  },
  { id: 'attendance', icon: '🕒', label: 'الحضور والغياب', path: '/attendance' },
  { id: 'library', icon: '📚', label: 'المكتبة', path: '/library' },
  { id: 'search', icon: '🔍', label: 'البحث المتقدم', path: '/search' },
  { id: 'reports', icon: '📈', label: 'التقارير', path: '/reports' },
  { id: 'requests', icon: '📋', label: 'الطلبات والشكاوى', path: '/requests' },
  { id: 'ai', icon: '🤖', label: 'المساعد الذكي', path: '/ai' },
  { id: 'news_admin', icon: '📰', label: 'الأخبار والمنشورات', path: '/news/admin' },
  { id: 'analytics', icon: '📊', label: 'الإحصاءات والمتابعة', path: '/analytics' },
  {
    id: 'tools', icon: '🛠️', label: 'أدوات النظام',
    children: [
      { label: 'أدوات عامة', path: '/tools', icon: '🔧' },
      { label: 'كودات QR', path: '/tools/qr', icon: '📱' },
    ]
  },
  { id: 'settings', icon: '⚙️', label: 'إعدادات النظام', path: '/settings' },
  { id: 'community', icon: '🇾🇪', label: 'المجتمع اليمني', path: '/community' },
  { id: 'achievements', icon: '🎨', label: 'إنجازاتنا', path: '/achievements' },
];

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
  onLogout: () => void;
  user: User | null;
  mobileOpen: boolean;
  onMobileClose: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ collapsed, onToggle, onLogout, user, mobileOpen, onMobileClose }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [openMenus, setOpenMenus] = useState<string[]>(['students']);

  const toggleMenu = (id: string) => {
    setOpenMenus(prev => prev.includes(id) ? prev.filter(m => m !== id) : [...prev, id]);
  };

  const isActive = (path: string) => location.pathname === path || location.pathname.startsWith(path + '/');

  const handleNav = (path: string) => {
    navigate(path);
    onMobileClose();
  };

  const sidebarContent = (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className={`flex items-center border-b border-blue-800/50 ${collapsed ? 'p-3 justify-center' : 'p-4 gap-3'}`}>
        <div className="w-10 h-10 rounded-xl bg-amber-400 flex items-center justify-center text-[#0f2744] font-black text-xl flex-shrink-0 shadow-md">إ</div>
        {!collapsed && (
          <div className="flex-1 min-w-0">
            <p className="text-white font-bold text-sm leading-tight truncate">{SCHOOL_NAME}</p>
            <p className="text-blue-300 text-xs truncate">عزاب • قعطبة • الضالع</p>
          </div>
        )}
        <button
          onClick={onToggle}
          className="text-blue-300 hover:text-white transition-colors flex-shrink-0 hidden lg:block p-1 rounded"
          title={collapsed ? 'توسيع' : 'طي'}
        >
          <span className="text-sm">{collapsed ? '◀' : '▶'}</span>
        </button>
      </div>

      {/* User Badge */}
      {!collapsed && user && (
        <div className="px-3 py-2.5 border-b border-blue-800/30 bg-blue-950/40">
          <div className="flex items-center gap-2">
            <div className={`w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0 ${user.role === 'admin' ? 'bg-amber-400 text-[#0f2744]' : 'bg-green-500'}`}>
              {user.name?.charAt(0)}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-white text-xs font-semibold truncate">{user.name}</p>
              <p className="text-blue-300 text-xs">{user.role === 'admin' ? '👑 مالك النظام' : '👤 مستخدم'}</p>
            </div>
          </div>
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-2 px-1.5 space-y-0.5">
        {menuItems.map(item => (
          <div key={item.id}>
            {item.children ? (
              <>
                <button
                  onClick={() => !collapsed && toggleMenu(item.id)}
                  title={collapsed ? item.label : undefined}
                  className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                    openMenus.includes(item.id)
                      ? 'text-amber-400 bg-blue-800/40'
                      : 'text-blue-100 hover:bg-blue-800/50 hover:text-white'
                  } ${collapsed ? 'justify-center' : ''}`}
                >
                  <span className="text-base flex-shrink-0">{item.icon}</span>
                  {!collapsed && (
                    <>
                      <span className="flex-1 text-right">{item.label}</span>
                      <span className="text-xs opacity-60">{openMenus.includes(item.id) ? '▲' : '▼'}</span>
                    </>
                  )}
                </button>
                {!collapsed && openMenus.includes(item.id) && (
                  <div className="mr-5 mt-0.5 space-y-0.5 border-r-2 border-blue-700/40 pr-2">
                    {item.children.map(child => (
                      <button
                        key={child.path}
                        onClick={() => handleNav(child.path)}
                        className={`w-full text-right px-3 py-2 text-xs rounded-lg transition-all flex items-center gap-2 ${
                          isActive(child.path)
                            ? 'bg-amber-400 text-[#0f2744] font-bold'
                            : 'text-blue-200 hover:bg-blue-800/50 hover:text-white'
                        }`}
                      >
                        <span className="flex-shrink-0">{child.icon}</span>
                        <span>{child.label}</span>
                      </button>
                    ))}
                  </div>
                )}
              </>
            ) : (
              <button
                onClick={() => handleNav(item.path!)}
                title={collapsed ? item.label : undefined}
                className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                  isActive(item.path!)
                    ? 'bg-amber-400 text-[#0f2744] font-bold'
                    : 'text-blue-100 hover:bg-blue-800/50 hover:text-white'
                } ${collapsed ? 'justify-center' : ''}`}
              >
                <span className="text-base flex-shrink-0">{item.icon}</span>
                {!collapsed && <span className="flex-1 text-right">{item.label}</span>}
              </button>
            )}
          </div>
        ))}
      </nav>

      {/* Footer */}
      {!collapsed && (
        <div className="p-3 border-t border-blue-800/50">
          <div className="text-center mb-3">
            <p className="text-amber-400 font-bold text-xs">{DEVELOPER.name}</p>
            <p className="text-blue-400 text-xs">{DEVELOPER.title}</p>
            <p className="text-blue-500 text-xs">{DEVELOPER.phone}</p>
          </div>
          <button
            onClick={onLogout}
            className="w-full py-2 bg-red-700 hover:bg-red-600 text-white rounded-lg text-xs font-semibold transition-colors flex items-center justify-center gap-2"
          >
            <span>🚪</span>
            <span>تسجيل الخروج</span>
          </button>
        </div>
      )}
      {collapsed && (
        <div className="p-2 border-t border-blue-800/50">
          <button onClick={onLogout} className="w-full py-2 bg-red-700 hover:bg-red-600 text-white rounded-lg text-xs transition-colors" title="تسجيل الخروج">🚪</button>
        </div>
      )}
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={`school-sidebar fixed right-0 top-0 h-screen z-40 shadow-2xl transition-all duration-300 hidden lg:flex flex-col ${collapsed ? 'w-16' : 'w-64'}`}
      >
        {sidebarContent}
      </aside>

      {/* Mobile Overlay */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="absolute inset-0 bg-black/60" onClick={onMobileClose} />
          <aside className="school-sidebar relative w-72 flex flex-col h-full shadow-2xl mr-auto">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
};

export default Sidebar;
