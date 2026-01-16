import React, { useState } from 'react';
import LandingView from './views/LandingView';
import RunnerView from './views/RunnerView';
import StudioView from './views/StudioView';
import { ThemeProvider } from './context/ThemeContext';
import ThemeToggle from './components/ThemeToggle';

function App() {
    const [currentView, setCurrentView] = useState('landing'); // 'landing', 'runner', 'studio'

    const renderView = () => {
        switch (currentView) {
            case 'runner':
                return <RunnerView onNavigate={setCurrentView} />;
            case 'studio':
                return <StudioView onNavigate={setCurrentView} />;
            case 'landing':
            default:
                return <LandingView onNavigate={setCurrentView} />;
        }
    };

    return (
        <ThemeProvider>
            <div className="min-h-screen transition-colors duration-300 dark:bg-gray-900">
                {renderView()}
            </div>
        </ThemeProvider>
    );
}

export default App;
