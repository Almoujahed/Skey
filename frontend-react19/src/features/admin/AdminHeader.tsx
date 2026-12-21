import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  Bell,
  ChevronDown,
  MessageSquare,
  Search
} from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';

interface AdminHeaderProps {
  onMenuToggle: () => void;
}

export default function AdminHeader({ onMenuToggle }: AdminHeaderProps) {
  const [isUserDropdownOpen, setIsUserDropdownOpen] = useState(false);
  const [isLangDropdownOpen, setIsLangDropdownOpen] = useState(false);
  const { lang, setLang, t } = useLanguage();
  const navigate = useNavigate();

  return (
    <header className="fixed top-0 left-0 right-0 h-16 bg-white border-b border-gray-200 z-30 flex items-center px-4 lg:px-6">
      {/* Mobile menu button */}
      <button
        onClick={onMenuToggle}
        className="lg:hidden p-2 hover:bg-gray-100 rounded-lg mr-3"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-gray-600">
          <line x1="4" y1="6" x2="20" y2="6" />
          <line x1="4" y1="12" x2="20" y2="12" />
          <line x1="4" y1="18" x2="20" y2="18" />
        </svg>
      </button>

      {/* Search Bar */}
      <div className="flex-1 max-w-xl">
        <div className="relative">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder={t('admin.header.searchPlaceholder')}
            className="w-full pr-10 pl-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
          />
        </div>
      </div>

      {/* Right Actions */}
      <div className="flex items-center gap-2 mr-4">
        {/* Language Selector */}
        <div className="relative">
          <button
            onClick={() => {
              setIsLangDropdownOpen(!isLangDropdownOpen);
              setIsUserDropdownOpen(false);
            }}
            className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <span className="text-lg">{lang === 'ar' ? '🇸🇦' : '🇺🇸'}</span>
            <span className="text-sm font-medium text-gray-700 hidden sm:inline">
              {lang === 'ar' ? 'AR' : 'EN'}
            </span>
            <ChevronDown className="w-3.5 h-3.5 text-gray-400" />
          </button>

          <AnimatePresence>
            {isLangDropdownOpen && (
              <motion.div
                initial={{ opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                transition={{ duration: 0.15 }}
                className="absolute top-full left-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg py-1 min-w-[140px] z-50"
              >
                <button
                  onClick={() => {
                    setLang('en')
                    setIsLangDropdownOpen(false)
                  }}
                  className="w-full flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 text-right"
                >
                  <span>🇺🇸</span>
                  <span>{t('admin.header.english')}</span>
                </button>
                <button
                  onClick={() => {
                    setLang('ar')
                    setIsLangDropdownOpen(false)
                  }}
                  className="w-full flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 text-right"
                >
                  <span>🇸🇦</span>
                  <span>{t('admin.header.arabic')}</span>
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Notification Bell */}
        <button
          onClick={() => navigate('/admin/notifications')}
          className="relative p-2 hover:bg-gray-50 rounded-lg transition-colors"
          title={t('admin.header.notifications') || 'الإشعارات'}
        >
          <Bell className="w-5 h-5 text-gray-600" />
          <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
            3
          </span>
        </button>

        {/* Message Icon */}
        <button
          onClick={() => navigate('/admin/support')}
          className="relative p-2 hover:bg-gray-50 rounded-lg transition-colors"
          title={t('admin.header.messages') || 'تذاكر الدعم'}
        >
          <MessageSquare className="w-5 h-5 text-gray-600" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-green-500 rounded-full" />
        </button>

        {/* User Profile */}
        <div className="relative">
          <button
            onClick={() => {
              setIsUserDropdownOpen(!isUserDropdownOpen);
              setIsLangDropdownOpen(false);
            }}
            className="flex items-center gap-3 pl-3 pr-2 py-1.5 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <div className="text-right hidden sm:block">
              <p className="text-sm font-semibold text-gray-900 leading-tight">Super Admin</p>
              <p className="text-xs text-gray-500 leading-tight">admin@skeystore.com</p>
            </div>
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
              S
            </div>
            <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform hidden sm:block ${isUserDropdownOpen ? 'rotate-180' : ''}`} />
          </button>

          <AnimatePresence>
            {isUserDropdownOpen && (
              <motion.div
                initial={{ opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                transition={{ duration: 0.15 }}
                className="absolute top-full left-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg py-1 min-w-[180px] z-50"
              >
                <button className="w-full text-right px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                  My Profile
                </button>
                <button className="w-full text-right px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                  Account Settings
                </button>
                <div className="border-t border-gray-100 my-1" />
                <button className="w-full text-right px-4 py-2 text-sm text-red-600 hover:bg-gray-50">
                  Sign Out
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
}
