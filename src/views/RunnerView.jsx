import React from 'react';
import { ArrowLeft } from 'lucide-react';
// demoProtocols import removed
import ProtocolViewer from '../components/ProtocolViewer';

import ProtocolSelectionMenu from '../components/ProtocolSelectionMenu';

const RunnerView = ({ onNavigate }) => {
    // State
    const [loadedProtocol, setLoadedProtocol] = React.useState(null);
    const [protocolState, setProtocolState] = React.useState({});

    const handleUpdate = (id, changes) => {
        setProtocolState(prev => ({
            ...prev,
            [id]: { ...prev[id], ...changes }
        }));
    };

    const handleProtocolLoaded = (data) => {
        setLoadedProtocol(data);
        setProtocolState({});
    };

    const handleExport = () => {
        // 1. Flatten the Protocol to get all blocks
        let allBlocks = [];
        if (loadedProtocol && loadedProtocol.phases) {
            loadedProtocol.phases.forEach(phase => {
                if (phase.activities) {
                    phase.activities.forEach(activity => {
                        if (activity.blocks) {
                            allBlocks = [...allBlocks, ...activity.blocks];
                        }
                    });
                }
            });
        }

        // 2. Generate CSV
        const csvString = "BlockID,Value\n"
            + allBlocks.map(block => {
                const state = protocolState[block.id];
                let val = "";
                if (state?.value) val = state.value;
                else if (state?.completed !== undefined) val = state.completed ? "Checked" : "Unchecked";

                // Escape double quotes
                const safeVal = val ? val.toString().replace(/"/g, '""') : "";
                return `${block.id},"${safeVal}"`
            }).join("\n");

        // 3. Download (Data URI method)
        // This method was confirmed working previously by the user
        const csvContent = "data:text/csv;charset=utf-8,\uFEFF" + csvString;
        const encodedUri = encodeURI(csvContent);

        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);

        // Simple timestamp
        const date = new Date();
        const timestamp = date.getFullYear() +
            (date.getMonth() + 1).toString().padStart(2, '0') +
            date.getDate().toString().padStart(2, '0') + "_" +
            date.getHours().toString().padStart(2, '0') +
            date.getMinutes().toString().padStart(2, '0');

        link.setAttribute("download", `session_log_${timestamp}.csv`);

        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    // Timer Effect
    React.useEffect(() => {
        const interval = setInterval(() => {
            setProtocolState(prev => {
                const next = { ...prev };
                let hasChanges = false;

                Object.keys(next).forEach(key => {
                    const blockState = next[key];
                    if (blockState.isTimerRunning && blockState.timerSeconds > 0) {
                        next[key] = { ...blockState, timerSeconds: blockState.timerSeconds - 1 };
                        hasChanges = true;
                    } else if (blockState.isTimerRunning && blockState.timerSeconds <= 0) {
                        // Timer finished
                        next[key] = { ...blockState, isTimerRunning: false };
                        hasChanges = true;
                    }
                });

                return hasChanges ? next : prev;
            });
        }, 1000);

        return () => clearInterval(interval);
    }, []);

    if (!loadedProtocol) {
        return (
            <ProtocolSelectionMenu
                onProtocolLoaded={handleProtocolLoaded}
                onCancel={() => onNavigate('landing')}
            />
        );
    }

    // Render the new Protocol Viewer
    return (
        <ProtocolViewer
            protocol={loadedProtocol}
            onExit={() => setLoadedProtocol(null)}
            protocolState={protocolState}
            onUpdate={handleUpdate}
            onExport={handleExport}
        />
    );
};

export default RunnerView;
