import { useState } from 'react';
import { motion } from 'framer-motion';
import { Outlet } from 'react-router-dom';
import AdminSidebar from './AdminSidebar';
import AdminHeader from './AdminHeader';
import { useLanguage } from '../../contexts/LanguageContext';

export default function AdminLayout() {
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const { lang } = useLanguage();

  return (
    <div dir={lang === 'ar' ? 'rtl' : 'ltr'} className="min-h-screen bg-gray-50">
      {/* Sidebar */}
      <div className="lg:fixed lg:top-0 lg:right-0 lg:h-screen lg:w-[260px] lg:z-40">
        <AdminSidebar
          isMobileOpen={isMobileSidebarOpen}
          onMobileClose={() => setIsMobileSidebarOpen(false)}
        />
      </div>

      {/* Main Content Area */}
      <div className="lg:mr-[260px] min-h-screen flex flex-col">
        {/* Header */}
        <AdminHeader onMenuToggle={() => setIsMobileSidebarOpen(true)} />

        {/* Main Content */}
        <main className="flex-1 pt-16 p-6">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <Outlet />
          </motion.div>
        </main>
      </div>
    </div>
  );
}
