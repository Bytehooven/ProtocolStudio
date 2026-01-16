import React from 'react';
import { PlayCircle, PenTool } from 'lucide-react';

const LandingView = ({ onNavigate }) => {
    return (
        <div className="min-h-screen bg-gray-100 dark:bg-gray-900 flex items-center justify-center p-8 transition-colors duration-300">
            <div className="max-w-4xl w-full grid grid-cols-1 md:grid-cols-2 gap-8">

                {/* Runner Card */}
                <button
                    onClick={() => onNavigate('runner')}
                    className="group flex flex-col items-center justify-center p-12 bg-white dark:bg-gray-800 rounded-2xl shadow-xl hover:shadow-2xl hover:scale-105 transition-all duration-300 border border-transparent hover:border-green-200 dark:hover:border-green-700"
                >
                    <div className="bg-green-100 dark:bg-green-900/30 p-6 rounded-full mb-6 group-hover:bg-green-200 dark:group-hover:bg-green-900/50 transition-colors">
                        <PlayCircle className="w-16 h-16 text-green-600 dark:text-green-400" />
                    </div>
                    <h2 className="text-3xl font-bold text-gray-800 dark:text-white mb-4">Run Session</h2>
                    <p className="text-center text-gray-500 dark:text-gray-400">
                        Execute an existing protocol. Capture data, timed events, and notes in real-time.
                    </p>
                </button>

                {/* Studio Card */}
                <button
                    onClick={() => onNavigate('studio')}
                    className="group flex flex-col items-center justify-center p-12 bg-white dark:bg-gray-800 rounded-2xl shadow-xl hover:shadow-2xl hover:scale-105 transition-all duration-300 border border-transparent hover:border-purple-200 dark:hover:border-purple-700"
                >
                    <div className="bg-purple-100 dark:bg-purple-900/30 p-6 rounded-full mb-6 group-hover:bg-purple-200 dark:group-hover:bg-purple-900/50 transition-colors">
                        <PenTool className="w-16 h-16 text-purple-600 dark:text-purple-400" />
                    </div>
                    <h2 className="text-3xl font-bold text-gray-800 dark:text-white mb-4">Studio</h2>
                    <p className="text-center text-gray-500 dark:text-gray-400">
                        Create and edit protocol blocks. Design the flow of your research session.
                    </p>
                </button>

            </div>
        </div>
    );
};

export default LandingView;
