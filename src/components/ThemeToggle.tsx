import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sun, Moon } from 'lucide-react';
import { useDashboardStore } from '../stores/dashboardStore';

export const ThemeToggle: React.FC = () => {
  const { isDarkMode, toggleDarkMode } = useDashboardStore();

  return (
    <AnimatePresence mode="wait">
      <motion.button
        key={isDarkMode ? 'dark' : 'light'}
        initial={{ opacity: 0, rotate: -180 }}
        animate={{ opacity: 1, rotate: 0 }}
        exit={{ opacity: 0, rotate: 180 }}
        transition={{ duration: 0.3 }}
        onClick={toggleDarkMode}
        className={`p-3 rounded-full transition-all duration-300 ${
          isDarkMode 
            ? 'bg-yellow-500 hover:bg-yellow-600 text-white' 
            : 'bg-gray-800 hover:bg-gray-900 text-yellow-400'
        }`}
        aria-label={isDarkMode ? 'Ativar modo claro' : 'Ativar modo escuro'}
      >
        {isDarkMode ? (
          <Sun className="w-5 h-5" />
        ) : (
          <Moon className="w-5 h-5" />
        )}
      </motion.button>
    </AnimatePresence>
  );
};