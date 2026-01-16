import React, { useState, useEffect } from 'react';
import { ArrowLeft, Save, Plus, Trash2, ArrowUp, ArrowDown, ChevronRight, ChevronDown, Layers, FileText, Box, FileJson, FileSpreadsheet, Download } from 'lucide-react';
import BlockRenderer from '../components/BlockRenderer';
import ProtocolSelectionMenu from '../components/ProtocolSelectionMenu';
import BlockEditor from '../components/BlockEditor';
import { protocolToExcel, excelToProtocol } from '../utils/excelHelpers';
import ThemeToggle from '../components/ThemeToggle';

const StudioView = ({ onNavigate }) => {
    // State now holds the entire nested protocol object
    const [protocol, setProtocol] = useState(null);
    const [expandedPhases, setExpandedPhases] = useState(new Set());
    const [expandedActivities, setExpandedActivities] = useState(new Set());

    // File System Access States
    const [fileHandle, setFileHandle] = useState(null);
    const [isAutoSaveEnabled, setIsAutoSaveEnabled] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [lastSaved, setLastSaved] = useState(null);
    const [isExportMenuOpen, setIsExportMenuOpen] = useState(false);

    // Change Tracking
    // We store the stringified version of the last saved protocol to check for changes
    const [savedProtocolStr, setSavedProtocolStr] = useState(null);

    const isDirty = protocol && savedProtocolStr ? JSON.stringify(protocol) !== savedProtocolStr : false;

    // --- Helpers ---
    const togglePhase = (id) => {
        const next = new Set(expandedPhases);
        if (next.has(id)) next.delete(id);
        else next.add(id);
        setExpandedPhases(next);
    };

    const toggleActivity = (id) => {
        const next = new Set(expandedActivities);
        if (next.has(id)) next.delete(id);
        else next.add(id);
        setExpandedActivities(next);
    };

    // --- Actions: Protocol Level ---
    const updateProtocolMeta = (field, value) => {
        setProtocol(prev => ({ ...prev, [field]: value }));
    };

    // --- Actions: Phase Level ---
    const addPhase = () => {
        const newPhase = {
            id: `ph-${Date.now()}`,
            title: "New Phase",
            activities: []
        };
        setProtocol(prev => ({
            ...prev,
            phases: [...prev.phases, newPhase]
        }));
        setExpandedPhases(prev => new Set(prev).add(newPhase.id));
    };

    const deletePhase = (phaseId) => {
        if (!confirm("Delete this phase and all its contents?")) return;
        setProtocol(prev => ({
            ...prev,
            phases: prev.phases.filter(p => p.id !== phaseId)
        }));
    };

    const movePhase = (index, direction) => {
        if (direction === 'up' && index === 0) return;
        if (direction === 'down' && index === protocol.phases.length - 1) return;
        const newPhases = [...protocol.phases];
        const targetIndex = direction === 'up' ? index - 1 : index + 1;
        [newPhases[index], newPhases[targetIndex]] = [newPhases[targetIndex], newPhases[index]];
        setProtocol(prev => ({ ...prev, phases: newPhases }));
    };

    const updatePhase = (phaseId, field, value) => {
        setProtocol(prev => ({
            ...prev,
            phases: prev.phases.map(p => p.id === phaseId ? { ...p, [field]: value } : p)
        }));
    };


    // --- Actions: Activity Level ---
    const addActivity = (phaseId) => {
        const newActivity = {
            id: `act-${Date.now()}`,
            title: "New Activity",
            blocks: []
        };
        setProtocol(prev => ({
            ...prev,
            phases: prev.phases.map(p => {
                if (p.id !== phaseId) return p;
                return { ...p, activities: [...p.activities, newActivity] };
            })
        }));
        setExpandedActivities(prev => new Set(prev).add(newActivity.id));
    };

    const deleteActivity = (phaseId, activityId) => {
        if (!confirm("Delete this activity?")) return;
        setProtocol(prev => ({
            ...prev,
            phases: prev.phases.map(p => {
                if (p.id !== phaseId) return p;
                return { ...p, activities: p.activities.filter(a => a.id !== activityId) };
            })
        }));
    };

    const moveActivity = (phaseId, index, direction) => {
        setProtocol(prev => ({
            ...prev,
            phases: prev.phases.map(p => {
                if (p.id !== phaseId) return p;
                if (direction === 'up' && index === 0) return p;
                if (direction === 'down' && index === p.activities.length - 1) return p;

                const newActivities = [...p.activities];
                const targetIndex = direction === 'up' ? index - 1 : index + 1;
                [newActivities[index], newActivities[targetIndex]] = [newActivities[targetIndex], newActivities[index]];
                return { ...p, activities: newActivities };
            })
        }));
    };

    const updateActivity = (phaseId, activityId, field, value) => {
        setProtocol(prev => ({
            ...prev,
            phases: prev.phases.map(p => {
                if (p.id !== phaseId) return p;
                return {
                    ...p,
                    activities: p.activities.map(a => a.id === activityId ? { ...a, [field]: value } : a)
                };
            })
        }));
    };


    // --- Actions: Block Level ---
    const addBlock = (phaseId, activityId) => {
        const newBlock = {
            id: `blk-${Date.now()}`,
            type: 'inform',
            variant: 'note',
            content: 'New content...',
            options: {}
        };
        setProtocol(prev => ({
            ...prev,
            phases: prev.phases.map(p => {
                if (p.id !== phaseId) return p;
                return {
                    ...p,
                    activities: p.activities.map(a => {
                        if (a.id !== activityId) return a;
                        return { ...a, blocks: [...a.blocks, newBlock] };
                    })
                };
            })
        }));
    };

    const deleteBlock = (phaseId, activityId, blockId) => {
        setProtocol(prev => ({
            ...prev,
            phases: prev.phases.map(p => {
                if (p.id !== phaseId) return p;
                return {
                    ...p,
                    activities: p.activities.map(a => {
                        if (a.id !== activityId) return a;
                        return { ...a, blocks: a.blocks.filter(b => b.id !== blockId) };
                    })
                };
            })
        }));
    };

    const moveBlock = (phaseId, activityId, index, direction) => {
        setProtocol(prev => ({
            ...prev,
            phases: prev.phases.map(p => {
                if (p.id !== phaseId) return p;
                return {
                    ...p,
                    activities: p.activities.map(a => {
                        if (a.id !== activityId) return a;
                        if (direction === 'up' && index === 0) return a;
                        if (direction === 'down' && index === a.blocks.length - 1) return a;

                        const newBlocks = [...a.blocks];
                        const targetIndex = direction === 'up' ? index - 1 : index + 1;
                        [newBlocks[index], newBlocks[targetIndex]] = [newBlocks[targetIndex], newBlocks[index]];
                        return { ...a, blocks: newBlocks };
                    })
                };
            })
        }));
    };

    const updateBlock = (phaseId, activityId, blockId, field, value) => {
        setProtocol(prev => ({
            ...prev,
            phases: prev.phases.map(p => {
                if (p.id !== phaseId) return p;
                return {
                    ...p,
                    activities: p.activities.map(a => {
                        if (a.id !== activityId) return a;
                        return {
                            ...a,
                            blocks: a.blocks.map(b => b.id === blockId ? { ...b, [field]: value } : b)
                        };
                    })
                };
            })
        }));
    };

    const updateBlockOptions = (phaseId, activityId, blockId, optionKey, value) => {
        setProtocol(prev => ({
            ...prev,
            phases: prev.phases.map(p => {
                if (p.id !== phaseId) return p;
                return {
                    ...p,
                    activities: p.activities.map(a => {
                        if (a.id !== activityId) return a;
                        return {
                            ...a,
                            blocks: a.blocks.map(b => {
                                if (b.id !== blockId) return b;
                                return { ...b, options: { ...b.options, [optionKey]: value } };
                            })
                        };
                    })
                };
            })
        }));
    };


    // --- Persistence Logic ---

    const handleSave = async () => {
        if (!isDirty) return; // Strictly save only when changed

        setIsSaving(true);
        try {
            const jsonString = JSON.stringify(protocol, null, 2);

            if (fileHandle) {
                // Save to existing handle (File System Access API)
                try {
                    const writable = await fileHandle.createWritable();
                    await writable.write(jsonString);
                    await writable.close();
                    setLastSaved(new Date());
                    setSavedProtocolStr(jsonString); // Mark as clean
                } catch (err) {
                    console.error("Failed to write to file handle", err);
                    // Check if permission denial or other error
                    if (err.name === 'NotAllowedError') {
                        alert("Permission to save was denied. Please use 'Save As' or grant permission.");
                    } else {
                        alert("Failed to save changes. You may need to 'Save As' again.");
                        setFileHandle(null);
                    }
                }
            } else {
                // If no handle (or fallback mode), trigger Save As
                await handleSaveAs();
            }
        } catch (err) {
            console.error("Save Error", err);
        } finally {
            setIsSaving(false);
        }
    };

    const handleSaveAs = async () => {
        const jsonString = JSON.stringify(protocol, null, 2);
        const suggestedName = protocol.title
            ? protocol.title.replace(/[^a-z0-9]/gi, '_').toLowerCase() + '.json'
            : 'protocol.json';

        // Try File System Access API
        if ('showSaveFilePicker' in window) {
            try {
                const handle = await window.showSaveFilePicker({
                    suggestedName: suggestedName,
                    types: [{
                        description: 'JSON Protocol',
                        accept: { 'application/json': ['.json'] },
                    }],
                });

                const writable = await handle.createWritable();
                await writable.write(jsonString);
                await writable.close();

                setFileHandle(handle);
                setLastSaved(new Date());
                setSavedProtocolStr(jsonString); // Mark as clean
                return;
            } catch (err) {
                if (err.name !== 'AbortError') {
                    console.warn("Save File Picker failed/unsupported", err);
                } else {
                    return; // User cancelled
                }
            }
        }

        // Fallback: Download Method
        const blob = new Blob([jsonString], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = suggestedName;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);

        // Note: In fallback mode, we CANNOT get a file handle, so we can't enable auto-save or "Overwrite".
        // The user effectively stays in "Untitled" mode.
        setSavedProtocolStr(jsonString); // We can still mark it as "saved" (clean) relative to the download.
    };

    // Auto-save Effect
    useEffect(() => {
        if (!isAutoSaveEnabled || !fileHandle || !protocol || !isDirty) return;

        const timer = setTimeout(() => {
            handleSave();
        }, 2000); // Auto-save after 2 seconds of inactivity

        return () => clearTimeout(timer);
    }, [protocol, isAutoSaveEnabled, fileHandle, isDirty]);

    const handleExportExcel = async () => {
        const buffer = await protocolToExcel(protocol);
        const fileName = protocol.title
            ? protocol.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()
            : 'protocol';

        const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `${fileName}_${Date.now()}.xlsx`;
        link.style.display = 'none';
        document.body.appendChild(link);

        setTimeout(() => {
            link.click();
            setTimeout(() => {
                document.body.removeChild(link);
                URL.revokeObjectURL(url);
            }, 150);
        }, 0);
    };

    const handleImportExcel = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = async (evt) => {
            const arrayBuffer = evt.target.result;
            try {
                const newProtocol = await excelToProtocol(arrayBuffer, undefined, undefined);
                // Don't overwrite ID/Title if not needed, but here we probably want a fresh start
                if (newProtocol) {
                    setProtocol(newProtocol);
                    setExpandedPhases(new Set(newProtocol.phases.map(p => p.id)));
                    // Import is treated as a "new" unsaved file (or dirty relative to previous)
                    // We don't have a handle for this content yet
                    setFileHandle(null);
                    setSavedProtocolStr(null); // Will trigger isDirty = true
                }
            } catch (err) {
                console.error("Excel Import Error", err);
                alert("Failed to parse Excel file.");
            }
        };
        reader.readAsArrayBuffer(file);
    };


    // --- RENDERERS ---

    const renderBlockEditor = (phaseId, activityId, block, index, totalBlocks) => (
        <BlockEditor
            key={block.id}
            phaseId={phaseId}
            activityId={activityId}
            block={block}
            index={index}
            totalBlocks={totalBlocks}
            moveBlock={moveBlock}
            deleteBlock={deleteBlock}
            updateBlock={updateBlock}
            updateBlockOptions={updateBlockOptions}
        />
    );

    const renderActivityEditor = (phaseId, activity, index, totalActivities) => (
        <div key={activity.id} className="ml-4 mb-4 border-l-2 border-gray-200 dark:border-gray-700 pl-4 transition-colors">
            <div className="flex items-center justify-between mb-2 group">
                <div
                    className="flex items-center gap-2 cursor-pointer hover:text-blue-600 dark:hover:text-blue-400"
                    onClick={() => toggleActivity(activity.id)}
                >
                    {expandedActivities.has(activity.id) ? <ChevronDown className="w-4 h-4 text-gray-400" /> : <ChevronRight className="w-4 h-4 text-gray-400" />}
                    <Box className="w-4 h-4 text-blue-500" />
                    <input
                        className="font-semibold text-gray-700 dark:text-gray-200 bg-transparent border-none focus:ring-0 p-0 w-48"
                        value={activity.title}
                        onChange={(e) => updateActivity(phaseId, activity.id, 'title', e.target.value)}
                    />
                </div>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button disabled={index === 0} onClick={() => moveActivity(phaseId, index, 'up')} className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 dark:text-gray-300 rounded disabled:opacity-30"><ArrowUp className="w-3 h-3" /></button>
                    <button disabled={index === totalActivities - 1} onClick={() => moveActivity(phaseId, index, 'down')} className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 dark:text-gray-300 rounded disabled:opacity-30"><ArrowDown className="w-3 h-3" /></button>
                    <button onClick={() => deleteActivity(phaseId, activity.id)} className="p-1 hover:bg-red-50 dark:hover:bg-red-900/20 text-red-500 rounded"><Trash2 className="w-3 h-3" /></button>
                </div>
            </div>

            {expandedActivities.has(activity.id) && (
                <div className="mt-2 text-sm">
                    {activity.blocks.map((block, i) => renderBlockEditor(phaseId, activity.id, block, i, activity.blocks.length))}
                    <button
                        onClick={() => addBlock(phaseId, activity.id)}
                        className="ml-4 text-xs text-blue-500 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 flex items-center gap-1 py-2"
                    >
                        <Plus className="w-3 h-3" /> Add Block
                    </button>
                </div>
            )}
        </div>
    );

    const renderPhaseEditor = (phase, index, totalPhases) => (
        <div key={phase.id} className="mb-6 bg-gray-50/50 dark:bg-gray-800/20 rounded-lg p-2 border border-gray-200 dark:border-gray-700 transition-colors">
            <div className="flex items-center justify-between px-2 py-2 bg-gray-100 dark:bg-gray-800 rounded group transition-colors">
                <div
                    className="flex items-center gap-2 cursor-pointer hover:text-blue-600 dark:hover:text-blue-400"
                    onClick={() => togglePhase(phase.id)}
                >
                    {expandedPhases.has(phase.id) ? <ChevronDown className="w-5 h-5 text-gray-500" /> : <ChevronRight className="w-5 h-5 text-gray-500" />}
                    <Layers className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                    <div>
                        <input
                            className="font-bold text-gray-800 dark:text-gray-100 bg-transparent border-none focus:ring-0 p-0 placeholder-gray-400"
                            value={phase.title}
                            onChange={(e) => updatePhase(phase.id, 'title', e.target.value)}
                        />
                        <div className="flex items-center gap-2">
                            <div className="text-[10px] text-gray-400 dark:text-gray-500 uppercase tracking-widest font-bold">Phase</div>
                            <span className="text-gray-300 dark:text-gray-600">|</span>
                            <div className="flex items-center gap-1">
                                <span className="text-[10px] text-gray-400">Duration:</span>
                                <input
                                    type="number"
                                    className="text-[10px] w-12 bg-transparent border-gray-200 dark:border-gray-600 rounded px-1 py-0.5 text-gray-600 dark:text-gray-300 focus:ring-1 focus:ring-blue-500"
                                    value={phase.estDuration || ''}
                                    onChange={(e) => updatePhase(phase.id, 'estDuration', parseInt(e.target.value) || 0)}
                                    placeholder="0"
                                    onClick={(e) => e.stopPropagation()}
                                />
                                <span className="text-[10px] text-gray-400">min</span>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="flex gap-2 opacity-50 group-hover:opacity-100 transition-opacity">
                    <button disabled={index === 0} onClick={() => movePhase(index, 'up')} className="p-1 hover:bg-white dark:hover:bg-gray-600 dark:text-gray-300 rounded shadow-sm disabled:opacity-30"><ArrowUp className="w-4 h-4" /></button>
                    <button disabled={index === totalPhases - 1} onClick={() => movePhase(index, 'down')} className="p-1 hover:bg-white dark:hover:bg-gray-600 dark:text-gray-300 rounded shadow-sm disabled:opacity-30"><ArrowDown className="w-4 h-4" /></button>
                    <button onClick={() => deletePhase(phase.id)} className="p-1 hover:bg-red-100 dark:hover:bg-red-900/30 text-red-500 rounded shadow-sm"><Trash2 className="w-4 h-4" /></button>
                </div>
            </div>

            {expandedPhases.has(phase.id) && (
                <div className="p-4 bg-white dark:bg-gray-800 mt-2 rounded border border-gray-100 dark:border-gray-700 shadow-inner transition-colors">
                    {phase.activities.map((act, i) => renderActivityEditor(phase.id, act, i, phase.activities.length))}

                    <button
                        onClick={() => addActivity(phase.id)}
                        className="w-full py-2 border-2 border-dashed border-gray-200 dark:border-gray-600 rounded text-gray-400 dark:text-gray-500 font-medium hover:border-blue-300 hover:text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-all flex items-center justify-center gap-2 text-sm"
                    >
                        <Plus className="w-4 h-4" /> Add Activity
                    </button>
                </div>
            )}
        </div>
    );

    // Validation Logic
    const totalPhaseTime = protocol?.phases?.reduce((sum, p) => sum + (p.estDuration || 0), 0) || 0;
    const protocolTime = protocol?.estDuration || 0;
    const durationDiff = protocolTime - totalPhaseTime;
    const isDurationValid = durationDiff === 0 && protocolTime > 0;

    if (!protocol) {
        return (
            <ProtocolSelectionMenu
                onProtocolLoaded={(data, handle) => {
                    setProtocol(data);
                    setSavedProtocolStr(JSON.stringify(data)); // Set initial clean state
                    setFileHandle(handle || null);
                    if (data.phases) {
                        setExpandedPhases(new Set(data.phases.map(p => p.id)));
                    }
                }}
                onCancel={() => onNavigate('landing')}
            />
        );
    }

    return (
        <div className="h-screen flex flex-col bg-gray-50 dark:bg-gray-900 overflow-hidden font-sans text-gray-900 dark:text-gray-100 transition-colors duration-300">
            {/* Header */}
            <div className="bg-white dark:bg-gray-800 px-6 py-4 shadow-sm border-b border-gray-200 dark:border-gray-700 flex items-center justify-between shrink-0 transition-colors duration-300 relative">
                <div className="flex items-center gap-4">
                    <button onClick={() => onNavigate('landing')} className="p-2 -ml-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full text-gray-600 dark:text-gray-400">
                        <ArrowLeft className="w-5 h-5" />
                    </button>
                    <div>
                        <h1 className="text-xl font-bold text-gray-800 dark:text-white">Protocol Studio</h1>
                        <input
                            className="text-xs text-gray-500 dark:text-gray-400 bg-transparent border-none p-0 focus:ring-0 w-64"
                            value={protocol.title}
                            onChange={(e) => updateProtocolMeta('title', e.target.value)}
                            placeholder="Protocol Title"
                        />
                        <div className="flex items-center gap-2 mt-1">
                            <span className="text-xs text-gray-400">Total Duration:</span>
                            <div className="flex items-center gap-1 bg-gray-100 dark:bg-gray-700 rounded px-1">
                                <input
                                    type="number"
                                    className="text-xs font-mono text-gray-600 dark:text-gray-300 bg-transparent border-none p-0 w-8 text-right focus:ring-0"
                                    value={Math.floor((protocol.estDuration || 0) / 60)}
                                    onChange={(e) => {
                                        const h = parseInt(e.target.value) || 0;
                                        const m = (protocol.estDuration || 0) % 60;
                                        updateProtocolMeta('estDuration', h * 60 + m);
                                    }}
                                    placeholder="0"
                                    min="0"
                                />
                                <span className="text-[10px] text-gray-400">h</span>
                                <input
                                    type="number"
                                    className="text-xs font-mono text-gray-600 dark:text-gray-300 bg-transparent border-none p-0 w-8 text-right focus:ring-0"
                                    value={(protocol.estDuration || 0) % 60}
                                    onChange={(e) => {
                                        const m = parseInt(e.target.value) || 0;
                                        const h = Math.floor((protocol.estDuration || 0) / 60);
                                        updateProtocolMeta('estDuration', h * 60 + m);
                                    }}
                                    placeholder="0"
                                    min="0"
                                    max="59"
                                />
                                <span className="text-[10px] text-gray-400">m</span>
                            </div>
                            {(() => {
                                if (protocolTime === 0 && totalPhaseTime === 0) return null;

                                if (isDurationValid) {
                                    return <span className="text-xs text-green-600 dark:text-green-400 font-bold px-2 py-0.5 bg-green-100 dark:bg-green-900/30 rounded border border-green-200 dark:border-green-800 flex items-center gap-1">✓ Synced</span>;
                                } else if (durationDiff > 0) {
                                    return (
                                        <div className="flex items-center gap-2 px-3 py-1 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-700/50 rounded text-amber-700 dark:text-amber-400 text-xs font-bold animate-pulse">
                                            <span>⚠️ Unallocated: {durationDiff}m</span>
                                        </div>
                                    );
                                } else {
                                    return (
                                        <div className="flex items-center gap-2 px-3 py-1 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded text-red-600 dark:text-red-400 text-xs font-bold animate-pulse">
                                            <span>🚫 Error: Over limit by {Math.abs(durationDiff)}m</span>
                                        </div>
                                    );
                                }
                            })()}
                        </div>
                    </div>
                </div>

                <div className="flex gap-2 items-center">
                    {/* Save Button */}
                    <button
                        onClick={handleSave}
                        disabled={isSaving || !isDirty}
                        className="flex items-center gap-2 px-4 py-2 bg-gray-900 dark:bg-blue-600 text-white font-medium rounded-md hover:bg-gray-800 dark:hover:bg-blue-700 shadow-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        title={!isDirty ? "No changes to save" : fileHandle ? "Save changes to disk" : "Download updated protocol (Browser restricted)"}
                    >
                        <Save className="w-4 h-4" />
                        {isSaving ? "Saving..." : "Save"}
                    </button>

                    {/* Auto-save Toggle: Always Visible, Disabled if no Handle */}
                    <div className={`flex items-center gap-2 px-3 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-md transition-opacity ${!fileHandle ? 'opacity-50 cursor-not-allowed' : ''}`}
                        title={!fileHandle ? "Auto-save unavailable: Browser blocked file access (Legacy Mode)" : "Toggle auto-save"}
                    >
                        <label className={`relative inline-flex items-center ${fileHandle ? 'cursor-pointer' : 'cursor-not-allowed'}`}>
                            <input
                                type="checkbox"
                                checked={isAutoSaveEnabled}
                                onChange={(e) => setIsAutoSaveEnabled(e.target.checked)}
                                disabled={!fileHandle}
                                className="sr-only peer"
                            />
                            <div className="w-9 h-5 bg-gray-200 peer-focus:outline-none dark:bg-gray-600 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-blue-600"></div>
                            <span className="ml-2 text-xs font-medium text-gray-700 dark:text-gray-300">Auto-save</span>
                        </label>
                        {lastSaved && fileHandle && (
                            <span className="text-[10px] text-gray-400">
                                {lastSaved.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                        )}
                    </div>

                    <div className="h-6 w-px bg-gray-300 dark:bg-gray-600 mx-1"></div>

                    {/* Export Menu */}
                    <div className="relative">
                        <button
                            onClick={() => setIsExportMenuOpen(!isExportMenuOpen)}
                            className="flex items-center gap-2 px-4 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-200 font-medium rounded-md hover:bg-gray-50 dark:hover:bg-gray-600 shadow-sm transition-colors"
                        >
                            <Download className="w-4 h-4" /> Export <ChevronDown className="w-3 h-3" />
                        </button>

                        {isExportMenuOpen && (
                            <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-800 rounded-md shadow-lg py-1 border border-gray-200 dark:border-gray-700 z-50">
                                <button
                                    onClick={() => { handleSaveAs(); setIsExportMenuOpen(false); }}
                                    className="flex w-full items-center gap-2 px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 text-left"
                                >
                                    <FileJson className="w-4 h-4 text-orange-500" /> Save as JSON...
                                </button>
                                <button
                                    onClick={() => { handleExportExcel(); setIsExportMenuOpen(false); }}
                                    disabled={!isDurationValid}
                                    title={!isDurationValid ? "Cannot export: Total Duration must match sum of Phase Durations" : "Export protocol to Excel"}
                                    className="flex w-full items-center gap-2 px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 text-left disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    <FileSpreadsheet className="w-4 h-4 text-green-600" /> Export to Excel (.xlsx)
                                </button>
                            </div>
                        )}
                        {/* Click overlay to close menu */}
                        {isExportMenuOpen && (
                            <div className="fixed inset-0 z-40" onClick={() => setIsExportMenuOpen(false)}></div>
                        )}
                    </div>

                    <button onClick={addPhase} className="ml-2 flex items-center gap-2 px-4 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-200 font-medium rounded-md hover:bg-gray-50 dark:hover:bg-gray-600 shadow-sm transition-colors">
                        <Plus className="w-4 h-4" /> Phase
                    </button>
                </div>
                {/* Theme Toggle in Header (Bottom Right of Header) */}
                <div className="absolute bottom-1 right-6">
                    <ThemeToggle />
                </div>
            </div>
            {/* Main Content */}
            <div className="flex-1 flex overflow-hidden">
                {/* LEFT: Editor Tree */}
                <div className="w-1/2 p-6 overflow-y-auto border-r border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 transition-colors duration-300">
                    <div className="max-w-2xl mx-auto pb-20">
                        {protocol.phases.map((phase, i) => renderPhaseEditor(phase, i, protocol.phases.length))}

                        {protocol.phases.length === 0 && (
                            <div className="text-center py-20 text-gray-400 dark:text-gray-500">
                                No phases yet. Click "Add Phase" to start.
                            </div>
                        )}
                    </div>
                </div>

                {/* RIGHT: Live Preview (Flattened view for now, or just render blocks) */}
                <div className="w-1/2 bg-gray-100 dark:bg-gray-950 p-8 overflow-y-auto transition-colors duration-300">
                    <div className="max-w-2xl mx-auto">
                        <h2 className="text-sm font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-4 flex justify-between items-center">
                            <span>Live Preview</span>
                        </h2>
                        <div className="bg-white dark:bg-gray-800 shadow-xl rounded-xl overflow-hidden min-h-[500px] border border-gray-200/60 dark:border-gray-700 transition-colors duration-300">
                            <header className="bg-slate-900 p-6 border-b border-gray-200 dark:border-gray-700">
                                <h1 className="text-xl font-bold tracking-tight text-white">{protocol.title}</h1>
                                <p className="text-sm text-slate-400 mt-1">ID: {protocol.id}</p>
                            </header>
                            <div className="p-8 space-y-8">
                                {protocol.phases.map(phase => (
                                    <div key={phase.id}>
                                        <h3 className="text-lg font-bold text-gray-800 dark:text-white mb-4 pb-2 border-b border-gray-100 dark:border-gray-700 flex items-center gap-2 transition-colors">
                                            <Layers className="w-5 h-5 text-gray-400 dark:text-gray-500" /> {phase.title}
                                            {phase.estDuration > 0 && <span className="ml-auto text-xs font-mono text-gray-400 bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded">{phase.estDuration} min</span>}
                                        </h3>
                                        {phase.activities.map(activity => (
                                            <div key={activity.id} className="mb-6 ml-4">
                                                <h4 className="text-md font-semibold text-blue-600 dark:text-blue-400 mb-3 flex items-center gap-2">
                                                    <Box className="w-4 h-4" /> {activity.title}
                                                </h4>
                                                <div className="space-y-4 ml-2 border-l-2 border-gray-100 dark:border-gray-800 pl-4 transition-colors">
                                                    {activity.blocks.map(block => (
                                                        <BlockRenderer key={block.id} block={block} state={{}} onUpdate={() => { }} />
                                                    ))}
                                                    {activity.blocks.length === 0 && <span className="text-xs text-gray-300 dark:text-gray-600 italic">Empty Activity</span>}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default StudioView;
