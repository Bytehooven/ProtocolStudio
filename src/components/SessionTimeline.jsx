import React, { useState, useEffect } from 'react';
import { Minus, Plus } from 'lucide-react';

/**
 * @param {Object} props
 * @param {number} props.totalStandardDuration - In minutes, the planned duration.
 * @param {Date} props.startTime - When the session actually started.
 * @param {Date} props.deadline - The current targeted end time.
 * @param {function} props.onDeadlineChange - (newDeadline) => void
 * @param {boolean} props.isActive - Is session running
 * @param {number} props.remainingStandardDuration - In minutes, how much "work" is left according to the plan.
 */
const SessionTimeline = ({ totalStandardDuration, startTime, deadline, onDeadlineChange, isActive, remainingStandardDuration }) => {
    const [now, setNow] = useState(new Date());

    useEffect(() => {
        if (!isActive) return;
        const interval = setInterval(() => setNow(new Date()), 1000);
        return () => clearInterval(interval);
    }, [isActive]);

    // 1. ELAPSED Time
    const elapsedMs = Math.max(0, now - startTime);
    const elapsedMinutes = elapsedMs / 1000 / 60;

    // 2. TIMELINE POSITION (Visualizing Time vs Budget)
    // We want to show:
    // - Actual Progress: % of Total Standard Duration completed? No.
    // - Timeline should represent the "Session Window" (Start -> Deadline).
    // - "Actual" Playhead: Where we are in the Window (Elapsed).
    // - "Ideal" Playhead: Where we SHOULD be based on Work Completed?

    // Calculated "Ideal" Position (Work Completed):
    // Total Duration - Work Remaining = Work Completed.
    // e.g. 60m - 55m = 5m completed.
    const standardWorkCompletedMinutes = Math.max(0, totalStandardDuration - remainingStandardDuration);

    // Window Data
    const totalWindowMs = deadline - startTime;
    const totalWindowMinutes = totalWindowMs / 1000 / 60;

    // Percentages for Bar
    // Playhead (Actual Time Spent):
    const actualPercent = Math.min(100, Math.max(0, (elapsedMinutes / totalWindowMinutes) * 100));

    // Ideal Mark (Standard Work Completed in Time terms):
    // If 1 min of work = 1 min of time, then "Work Completed" maps 1:1 to "Time Position".
    const idealPercent = Math.min(100, Math.max(0, (standardWorkCompletedMinutes / totalWindowMinutes) * 100));

    // 3. PACING METRIC (Projected Finish vs Deadline)
    // Projected Finish = Now + Remaining Work
    // Spare Time = (Deadline - Projected Finish)
    //            = (Deadline - Now) - Remaining Work
    //            = Remaining Actual Time - Remaining Work
    // If Spare Time > 0: We have extra time (Ahead).
    // If Spare Time < 0: We don't have enough time (Behind).

    const remainingActualMinutes = Math.max(0, (deadline - now) / 1000 / 60);
    // If remainingStandardDuration is 0 (due to bad data or completion), we use 0. 
    // This allows "Ahead" status if we finished early.

    const spareMinutes = remainingActualMinutes - remainingStandardDuration;

    // Display Logic:
    // If Spare > 0: "Ahead of Schedule" (Positive).
    // If Spare < 0: "Behind Schedule" (Negative).
    // Note: User convention might be Negative = Ahead. 
    // User Screenshot: "-58:44 Ahead". 
    // This implies they view "Delta" as "Duration Difference".
    // Let's stick to explicit labels "Ahead" / "Behind" and show magnitude.

    const isAhead = spareMinutes >= 0;
    const absSpare = Math.abs(spareMinutes);

    // Helpers
    const formatDuration = (min) => {
        const abs = Math.abs(min);
        const m = Math.floor(abs);
        const s = Math.floor((abs - m) * 60);
        return `${m}:${s.toString().padStart(2, '0')}`; // M:SS
    }

    // End Time formatting
    const endTimeStr = deadline.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });

    // Handlers
    const adjustDeadline = (min) => {
        onDeadlineChange(new Date(deadline.getTime() + min * 60 * 1000));
    };

    const handleTimeChange = (e) => {
        const [h, m] = e.target.value.split(':').map(Number);
        const newDeadline = new Date(deadline);
        newDeadline.setHours(h);
        newDeadline.setMinutes(m);
        // Handle day rollover if needed? Assuming same day for simplicity of MVP.
        if (newDeadline < startTime) {
            // If user sets time earlier than start, maybe next day? 
            // Enh: Assume if set time is drastically different it might be date change. 
            // For now, just set H:M on the current deadline day.
        }
        onDeadlineChange(newDeadline);
    }

    return (
        <div className="flex items-center gap-6 flex-1 min-w-0 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm px-4 py-2 transition-colors h-16">

            {/* 1. ELAPSED */}
            <div className="flex flex-col items-start min-w-[60px]">
                <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">Elapsed</span>
                <span className="text-xl font-mono font-bold text-gray-700 dark:text-gray-200 leading-none">
                    {formatDuration(elapsedMinutes)}
                </span>
            </div>

            {/* 2. TIMELINE (Flexible) */}
            <div className="flex-1 h-3 bg-gray-100 dark:bg-gray-700 rounded-full relative overflow-visible mx-2">
                {/* Connecting Line (Pacing Visual) */}
                <div
                    className={`absolute top-1/2 -translate-y-1/2 h-1 transition-all duration-500 opacity-50 ${isAhead ? 'bg-green-400' : 'bg-red-400'}`}
                    style={{
                        left: `${Math.min(actualPercent, idealPercent)}%`,
                        width: `${Math.abs(actualPercent - idealPercent)}%`
                    }}
                />

                {/* Ideal Playhead (Work Completed) - Ghost/Target */}
                <div
                    className="absolute top-1/2 -translate-y-1/2 w-3 h-3 bg-gray-300 dark:bg-gray-600 rounded-full border-2 border-white dark:border-gray-800 shadow z-10 transition-all duration-500"
                    style={{ left: `${idealPercent}%`, marginLeft: '-6px' }}
                    title="Ideal Pace (Work Standard)"
                />

                {/* Actual Playhead (Time Elapsed) */}
                <div
                    className={`absolute top-1/2 -translate-y-1/2 w-4 h-4 rounded-full border-2 border-white dark:border-gray-900 shadow-lg z-20 transition-all duration-500 ${isAhead ? 'bg-blue-500' : 'bg-amber-500'}`}
                    style={{ left: `${actualPercent}%`, marginLeft: '-8px' }}
                    title="Actual Time Elapsed"
                />
            </div>

            {/* 3. REMAINING (Countdown) */}
            <div className="flex flex-col items-end min-w-[60px]">
                <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">Remaining</span>
                <span className={`text-xl font-mono font-bold leading-none ${remainingActualMinutes < 5 ? 'text-red-500 animate-pulse' : 'text-gray-700 dark:text-gray-200'}`}>
                    {formatDuration(remainingActualMinutes)}
                </span>
            </div>

            {/* 4. DELTA (Projected Pacing) */}
            <div className="flex flex-col items-end min-w-[80px] border-l border-gray-200 dark:border-gray-700 pl-4 border-dashed">
                <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">Pacing</span>
                <div className={`flex items-baseline gap-1 ${isAhead ? 'text-green-500' : 'text-red-500'}`}>
                    <span className="text-sm font-bold leading-none">
                        {isAhead ? '-' : '+'}{formatDuration(absSpare)}
                    </span>
                </div>
                <span className={`text-[9px] font-bold uppercase tracking-tight ${isAhead ? 'text-green-600/70' : 'text-red-600/70'}`}>
                    {isAhead ? 'Ahead of Sched' : 'Behind Sched'}
                </span>
            </div>


            {/* 5. END TIME CONTROL */}
            <div className="flex flex-col items-end min-w-[100px] border-l border-gray-200 dark:border-gray-700 pl-4">
                <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider mb-0.5">End Time</span>
                <div className="flex items-center gap-1 bg-gray-100 dark:bg-gray-900 rounded p-0.5 border border-gray-200 dark:border-gray-700">
                    <button onClick={() => adjustDeadline(-5)} className="w-5 h-5 flex items-center justify-center text-gray-500 hover:bg-white dark:hover:bg-gray-800 rounded text-xs"><Minus className="w-3 h-3" /></button>
                    <input
                        type="time"
                        value={endTimeStr}
                        onChange={handleTimeChange}
                        className="bg-transparent border-none p-0 text-xs font-mono font-bold text-center w-12 text-gray-800 dark:text-gray-200 focus:ring-0"
                    />
                    <button onClick={() => adjustDeadline(5)} className="w-5 h-5 flex items-center justify-center text-gray-500 hover:bg-white dark:hover:bg-gray-800 rounded text-xs"><Plus className="w-3 h-3" /></button>
                </div>
            </div>
        </div>
    );
};
export default SessionTimeline;
