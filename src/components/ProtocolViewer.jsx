import React, { useState, useEffect } from 'react';
import { ArrowLeft, ChevronRight, ArrowRight, Play } from 'lucide-react';
import BlockRenderer from './BlockRenderer';
import SessionTimeline from './SessionTimeline';
import ThemeToggle from './ThemeToggle';

const ProtocolViewer = ({ protocol, onExit, protocolState, onUpdate, onExport }) => {
    // 1. Initial State: Select the first Phase ID
    const [activePhaseId, setActivePhaseId] = useState(protocol.phases[0]?.id);
    // Initialize with the first activity of the first phase
    const [activeActivityId, setActiveActivityId] = useState(protocol.phases[0]?.activities[0]?.id);

    // Helper: Find the active phase object
    const activePhaseIndex = protocol.phases.findIndex(p => p.id === activePhaseId);
    const activePhase = protocol.phases[activePhaseIndex];

    // Time Keeper State
    const [sessionDeadline, setSessionDeadline] = useState(null);
    const [sessionStart, setSessionStart] = useState(null);
    const [now, setNow] = useState(new Date());

    useEffect(() => {
        if (!sessionDeadline) return;
        const interval = setInterval(() => setNow(new Date()), 1000);
        return () => clearInterval(interval);
    }, [sessionDeadline]);

    const activeActivityIndex = activePhase?.activities.findIndex(a => a.id === activeActivityId);
    const activeActivity = activePhase?.activities[activeActivityIndex];

    // Navigation Handlers
    const handleNext = () => {
        if (!activePhase || !activeActivity) return;

        // Check if there is a next activity in the current phase
        if (activeActivityIndex < activePhase.activities.length - 1) {
            setActiveActivityId(activePhase.activities[activeActivityIndex + 1].id);
        }
        // Else, check if there is a next phase
        else if (activePhaseIndex < protocol.phases.length - 1) {
            const nextPhase = protocol.phases[activePhaseIndex + 1];
            setActivePhaseId(nextPhase.id);
            setActiveActivityId(nextPhase.activities[0].id); // Go to first activity of next phase
        }
    };

    const handlePrevious = () => {
        if (!activePhase || !activeActivity) return;

        // Check if there is a previous activity in the current phase
        if (activeActivityIndex > 0) {
            setActiveActivityId(activePhase.activities[activeActivityIndex - 1].id);
        }
        // Else, check if there is a previous phase
        else if (activePhaseIndex > 0) {
            const prevPhase = protocol.phases[activePhaseIndex - 1];
            setActivePhaseId(prevPhase.id);
            // Go to LAST activity of previous phase
            setActiveActivityId(prevPhase.activities[prevPhase.activities.length - 1].id);
        }
    };

    // Derived state for button disabled status
    const isFirstActivity = activePhaseIndex === 0 && activeActivityIndex === 0;
    const isLastActivity = activePhaseIndex === protocol.phases.length - 1 && activeActivityIndex === activePhase?.activities.length - 1;

    // Validation checks
    const incompleteRequiredBlocks = activeActivity?.blocks.filter(block => {
        if (!block.options?.required) return false;
        const blockState = protocolState?.[block.id];

        // Check based on block type (extend logic as needed)
        if (block.variant === 'checkbox') {
            return !blockState?.completed;
        }
        if (block.variant === 'input') {
            return !blockState?.value || blockState.value.trim() === '';
        }
        if (block.variant === 'dropdown') {
            return !blockState?.value || blockState.value === '';
        }
        return false;
    });

    const hasIncompleteRequired = incompleteRequiredBlocks?.length > 0;

    return (
        <div className="flex flex-col h-screen bg-gray-50 dark:bg-gray-900 font-sans text-gray-900 dark:text-gray-100 transition-colors duration-300">

            {/* --- Top Navigation Bar --- */}
            <header className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700 z-10 shrink-0 transition-colors duration-300">

                {/* Title Row */}
                <div className="px-6 py-4 flex items-center justify-between gap-8">
                    <div className="flex items-center gap-4">
                        <button
                            onClick={onExit}
                            className="p-2 -ml-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
                            title="Exit Session"
                        >
                            <ArrowLeft className="w-5 h-5" />
                        </button>
                        <div>
                            <h1 className="text-lg font-bold text-gray-900 dark:text-white leading-tight">{protocol.title}</h1>
                        </div>
                    </div>

                    <div className="flex items-center gap-4 flex-1 justify-end min-w-0">
                        {/* Validation Check */}
                        {(() => {
                            const totalPhaseTime = protocol.phases.reduce((sum, p) => sum + (p.estDuration || 0), 0);
                            const protocolTime = protocol.estDuration || 0;
                            const diff = protocolTime - totalPhaseTime;
                            const isValid = diff === 0 && protocolTime > 0;

                            if (sessionDeadline) {
                                // Session is running, show Timeline
                                return (
                                    <SessionTimeline
                                        totalStandardDuration={protocol.estDuration || 60}
                                        startTime={sessionStart}
                                        deadline={sessionDeadline}
                                        onDeadlineChange={setSessionDeadline}
                                        isActive={!!sessionDeadline}
                                        remainingStandardDuration={(() => {
                                            const currentPhaseIndex = protocol.phases.findIndex(p => p.id === activePhaseId);
                                            if (currentPhaseIndex === -1) return 0;
                                            const remainingPhases = protocol.phases.slice(currentPhaseIndex);
                                            return remainingPhases.reduce((sum, p) => sum + (p.estDuration || 0), 0);
                                        })()}
                                    />
                                );
                            }

                            // Session NOT running: Show Start Button OR Error
                            if (!isValid) {
                                return (
                                    <div className="flex items-center gap-2 px-3 py-1.5 bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-300 rounded text-xs font-bold border border-red-200 dark:border-red-800" title="Total Duration does not match sum of Phase Durations. Fix in Studio.">
                                        <span>🚫 Invalid Timer Data ({diff > 0 ? `+${diff}` : diff}m)</span>
                                    </div>
                                );
                            }

                            return (
                                <button
                                    onClick={() => {
                                        const durationMin = protocol.estDuration || 60;
                                        const start = new Date();
                                        setSessionStart(start);
                                        setSessionDeadline(new Date(start.getTime() + durationMin * 60 * 1000));
                                    }}
                                    className="px-3 py-1.5 bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 rounded-md text-sm font-medium flex items-center gap-2 border border-green-200 dark:border-green-800 hover:bg-green-100 transition-colors"
                                >
                                    <Play className="w-3 h-3" /> Start Session ({protocol.estDuration || 60}m)
                                </button>
                            );
                        })()}

                        <button
                            onClick={onExport}
                            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors flex items-center gap-2 text-nowrap"
                        >
                            Export Session
                        </button>
                    </div>
                </div>

                {/* Phase Tabs with Timing Support */}
                <div className="flex px-6 gap-8 pt-2">
                    {protocol.phases.map(phase => {
                        const isActive = phase.id === activePhaseId;
                        return (
                            <button
                                key={phase.id}
                                onClick={() => {
                                    setActivePhaseId(phase.id);
                                    setActiveActivityId(phase.activities[0]?.id);
                                }}
                                className={`
                            relative pb-3 px-1 text-sm font-medium transition-all
                            ${isActive
                                        ? 'text-blue-600 dark:text-blue-400'
                                        : 'text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200'}
                        `}
                            >
                                {phase.title}
                                {isActive && (
                                    <div className="absolute bottom-0 left-0 w-full h-0.5 bg-blue-600 dark:bg-blue-400 rounded-t-full"></div>
                                )}
                            </button>
                        )
                    })}
                </div>
                {/* Theme Toggle (Absolute/Floating in Header or aligned right) */}
                <div className="absolute bottom-2 right-6">
                    <ThemeToggle />
                </div>
            </header>

            {/* --- Main Content Area (Split Layout) --- */}
            <div className="flex-1 flex overflow-hidden">

                {/* Sidebar (Activities) */}
                <nav className="w-64 bg-gray-50 dark:bg-gray-900 border-r border-gray-200 dark:border-gray-700 flex flex-col py-6 overflow-y-auto transition-colors duration-300">
                    <div className="px-6 mb-4">
                        <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider">
                            {activePhase?.title}
                            {(() => {
                                // Show adjusted time for active phase
                                if (!sessionDeadline) return activePhase?.estDuration ? <span> ({activePhase.estDuration}m)</span> : null;

                                // Logic for adjusted time
                                const currentPhaseIndex = protocol.phases.findIndex(p => p.id === activePhaseId);
                                const futurePhases = protocol.phases.slice(currentPhaseIndex);
                                const originalTimeRemaining = futurePhases.reduce((sum, p) => sum + (p.estDuration || 0), 0) * 60 * 1000;

                                if (originalTimeRemaining <= 0) return null;

                                const actualTimeRemaining = Math.max(0, sessionDeadline - now);
                                const scalingFactor = actualTimeRemaining / originalTimeRemaining;

                                const adjustedDuration = (activePhase.estDuration || 0) * scalingFactor; // in minutes
                                // Format nicely (e.g. 15m 30s)
                                const m = Math.floor(adjustedDuration);
                                const s = Math.floor((adjustedDuration - m) * 60);

                                return (
                                    <span className={`ml-2 normal-case font-mono ${scalingFactor < 0.9 ? 'text-red-500' : scalingFactor > 1.1 ? 'text-green-500' : 'text-gray-400'}`}>
                                        ~{m}m {s}s
                                    </span>
                                )
                            })()}
                        </h3>
                    </div>

                    <div className="space-y-1">
                        {activePhase?.activities.map(activity => {
                            const isActive = activity.id === activeActivityId;
                            return (
                                <button
                                    key={activity.id}
                                    onClick={() => setActiveActivityId(activity.id)}
                                    className={`
                                w-full text-left px-6 py-3 flex items-center justify-between border-l-4 transition-colors
                                ${isActive
                                            ? 'bg-white dark:bg-gray-800 border-blue-500 text-blue-700 dark:text-blue-400 shadow-sm'
                                            : 'border-transparent text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-white'}
                            `}
                                >
                                    <span className="font-medium text-sm truncate pr-2">{activity.title}</span>
                                    {isActive && <ChevronRight className="w-4 h-4 opacity-50 flex-shrink-0" />}
                                </button>
                            );
                        })}
                    </div>
                </nav>

                {/* Content (Blocks) */}
                <main className="flex-1 overflow-y-auto bg-gray-100 dark:bg-gray-950 p-8 flex flex-col transition-colors duration-300">
                    <div className="max-w-3xl mx-auto w-full space-y-6 flex-grow">
                        {/* Activity Header */}
                        <div className="mb-8">
                            <h2 className="text-2xl font-bold text-gray-800 dark:text-white">{activeActivity?.title}</h2>
                            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Activity ID: {activeActivity?.id}</p>
                        </div>

                        {/* Blocks List */}
                        {activeActivity?.blocks.map(block => (
                            <BlockRenderer
                                key={block.id}
                                block={block}
                                state={protocolState?.[block.id] || {}}
                                onUpdate={onUpdate}
                            />
                        ))}

                        {/* Empty State / End of Activity */}
                        {!activeActivity && (
                            <div className="text-center py-20 text-gray-400">
                                Select an activity to begin.
                            </div>
                        )}
                    </div>

                    {/* Navigation Footer */}
                    <div className="max-w-3xl mx-auto w-full pt-12 pb-8 flex justify-between items-center border-t border-gray-200 dark:border-gray-800 mt-8">
                        <button
                            onClick={handlePrevious}
                            disabled={isFirstActivity}
                            className={`flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition-colors
                                ${isFirstActivity
                                    ? 'text-gray-300 dark:text-gray-700 cursor-not-allowed'
                                    : 'text-gray-600 dark:text-gray-300 hover:bg-white dark:hover:bg-gray-800 hover:shadow-sm bg-gray-200 dark:bg-gray-800'}`}
                        >
                            <ArrowLeft className="w-5 h-5" />
                            Previous Activity
                        </button>

                        <div className="flex flex-col items-end">
                            {hasIncompleteRequired && (
                                <div className="mb-2 text-xs font-semibold text-red-500 bg-red-50 dark:bg-red-900/20 px-3 py-1 rounded-full animate-pulse">
                                    Complete {incompleteRequiredBlocks.length} required item(s) to proceed
                                </div>
                            )}
                            <button
                                onClick={handleNext}
                                disabled={isLastActivity || hasIncompleteRequired}
                                className={`flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition-all text-white shadow-md
                                    ${(isLastActivity || hasIncompleteRequired)
                                        ? 'bg-gray-300 dark:bg-gray-700 cursor-not-allowed shadow-none'
                                        : 'bg-blue-600 hover:bg-blue-700 hover:shadow-lg'}`}
                            >
                                Next Activity
                                <ArrowRight className="w-5 h-5" />
                            </button>
                        </div>
                    </div>
                </main>

            </div>

        </div>
    );
};

export default ProtocolViewer;
