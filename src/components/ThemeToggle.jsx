import React from 'react';
import { useTheme } from '../context/ThemeContext';

const ThemeToggle = () => {
    const { isDarkMode, toggleTheme } = useTheme();

    return (
        <button
            onClick={toggleTheme}
            className={`
                w-10 h-5 rounded-full p-0.5 cursor-pointer transition-colors duration-500 shadow-sm z-50
                flex items-center shrink-0
                ${isDarkMode ? 'bg-slate-700' : 'bg-gray-300'}
            `}
            aria-label="Toggle Dark Mode"
        >
            {/* Sliding Thumb (Sun/Moon) */}
            <div
                className={`
                    w-4 h-4 rounded-full shadow-md transform transition-transform duration-500 flex items-center justify-center overflow-hidden relative
                    ${isDarkMode ? 'translate-x-5 bg-gray-100' : 'translate-x-0 bg-yellow-400'}
                `}
            >
                {isDarkMode && (
                    <>
                        <div className="absolute top-0.5 right-1 w-1 h-1 bg-gray-300 rounded-full opacity-50" />
                        <div className="absolute bottom-1 left-1 w-1.5 h-1.5 bg-gray-300 rounded-full opacity-50" />
                    </>
                )}
            </div>
        </button>
    );
};

export default ThemeToggle;
