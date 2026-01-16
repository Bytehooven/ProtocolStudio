import React, { useState, useEffect } from 'react';
import { ArrowUp, ArrowDown, Trash2, Mic, FileText, CheckSquare, Type, AlertTriangle, Monitor, Image as ImageIcon } from 'lucide-react';

const BLOCK_VARIANTS = {
    verbal: {
        label: 'Verbal',
        icon: Mic,
        options: [
            { value: 'script', label: 'Script', type: 'verbal' },
            { value: 'bullets', label: 'Bullets', type: 'verbal' }
        ]
    },
    inform: {
        label: 'Information',
        icon: FileText,
        options: [
            { value: 'note', label: 'Note', type: 'inform' },
            { value: 'alert', label: 'Alert', type: 'inform' },
            { value: 'image', label: 'Image', type: 'media' }
        ]
    },
    procedural: {
        label: 'Procedural',
        icon: CheckSquare,
        options: [
            { value: 'action', label: 'Action', type: 'procedural' }
        ]
    },
    digital: {
        label: 'Interactive',
        icon: Monitor,
        options: [
            { value: 'input', label: 'Text Input', type: 'digital' },
            { value: 'scale', label: 'Scale / Slider', type: 'digital' },
            { value: 'multiselect', label: 'Multi-Select', type: 'digital' },
            { value: 'datetime', label: 'Date / Time', type: 'digital' },
            { value: 'timer', label: 'Timer', type: 'digital' },
            { value: 'checkbox', label: 'Checkbox', type: 'digital' },
            { value: 'dropdown', label: 'Dropdown', type: 'digital' }
        ]
    }
};

const FLAT_VARIANTS = Object.values(BLOCK_VARIANTS).flatMap(g => g.options);

const BlockEditor = ({
    phaseId,
    activityId,
    block,
    index,
    totalBlocks,
    moveBlock,
    deleteBlock,
    updateBlock,
    updateBlockOptions
}) => {
    // Local state for the dropdown items input to support comfortable editing
    // We initialize it from the props, but then it drifts as user types.
    // We sync back to props on Blur (or debounced).
    const [itemsInput, setItemsInput] = useState(block.options?.items?.join(', ') || '');

    // Sync from props if the block ID changes (switching blocks) or if external update happens
    // We need to be careful not to overwrite user typing if they are typing. 
    // Usually, comparing ID is enough.
    useEffect(() => {
        setItemsInput(block.options?.items?.join(', ') || '');
    }, [block.id, block.options?.items]);

    const handleItemsChange = (e) => {
        setItemsInput(e.target.value);
    };

    const handleItemsBlur = () => {
        const rawValue = itemsInput;
        // Helper to expand ranges like "Prefix {1-10}" -> "Prefix 1, Prefix 2..."
        const expandRanges = (arr) => {
            return arr.flatMap(item => {
                const match = item.match(/^(.*)\{(\d+)-(\d+)\}(.*)$/);
                if (match) {
                    const [, prefix, startStr, endStr, suffix] = match;
                    const start = parseInt(startStr, 10);
                    const end = parseInt(endStr, 10);
                    if (!isNaN(start) && !isNaN(end) && start <= end) {
                        const expanded = [];
                        // Cap expansion to avoid performance issues (e.g. {1-10000})
                        const limit = Math.min(end, start + 100);
                        for (let i = start; i <= limit; i++) {
                            expanded.push(`${prefix}${i}${suffix}`);
                        }
                        return expanded;
                    }
                }
                return [item];
            });
        };

        const splitItems = rawValue.split(',');
        const expandedItems = expandRanges(splitItems);
        const finalItems = expandedItems.map(s => s.trim()).filter(s => s !== '');

        updateBlockOptions(phaseId, activityId, block.id, 'items', finalItems);
        // We will receive new props in useEffect which will re-format the input string. 
        // Example: User types "A, B" -> Blur -> Props update -> useEffect sets Input to "A, B".
        // Example: User types "A,   " -> Blur -> Props update to ["A"] -> useEffect sets Input to "A".
    };

    return (
        <div key={block.id} className="bg-white dark:bg-gray-800 p-3 rounded shadow-sm border border-gray-200 dark:border-gray-700 group mb-2 ml-4 transition-colors">
            {/* Block Header */}
            <div className="flex justify-between items-start mb-2">
                <div className="flex gap-2 items-center">
                    <span className="text-xs font-mono text-gray-400 dark:text-gray-500 mt-1">Block</span>
                    <select
                        value={block.variant}
                        onChange={(e) => {
                            const newVariant = e.target.value;
                            const option = FLAT_VARIANTS.find(o => o.value === newVariant);
                            if (option) {
                                updateBlock(phaseId, activityId, block.id, 'type', option.type);
                                updateBlock(phaseId, activityId, block.id, 'variant', newVariant);
                            }
                        }}
                        className="text-xs font-bold uppercase bg-gray-100 dark:bg-gray-700 dark:text-white border border-gray-300 dark:border-gray-600 rounded px-2 py-1 outline-none focus:border-blue-500"
                    >
                        {Object.entries(BLOCK_VARIANTS).map(([key, group]) => (
                            <optgroup key={key} label={group.label}>
                                {group.options.map(opt => (
                                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                                ))}
                            </optgroup>
                        ))}
                    </select>
                </div>
                <div className="flex gap-1 opacity-50 group-hover:opacity-100 transition-opacity">
                    <button disabled={index === 0} onClick={() => moveBlock(phaseId, activityId, index, 'up')} className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 dark:text-gray-300 rounded disabled:opacity-30"><ArrowUp className="w-3 h-3" /></button>
                    <button disabled={index === totalBlocks - 1} onClick={() => moveBlock(phaseId, activityId, index, 'down')} className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 dark:text-gray-300 rounded disabled:opacity-30"><ArrowDown className="w-3 h-3" /></button>
                    <button onClick={() => deleteBlock(phaseId, activityId, block.id)} className="p-1 hover:bg-red-50 dark:hover:bg-red-900/20 text-red-500 rounded ml-1"><Trash2 className="w-3 h-3" /></button>
                </div>
            </div>

            {/* Content */}
            <textarea
                className="w-full text-sm p-2 border border-gray-200 dark:border-gray-600 dark:bg-gray-900 dark:text-white rounded focus:ring-1 focus:ring-blue-400 outline-none font-mono mb-2"
                rows={2}
                value={block.content}
                onChange={(e) => updateBlock(phaseId, activityId, block.id, 'content', e.target.value)}
                onKeyDown={(e) => {
                    if (e.ctrlKey || e.metaKey) {
                        const start = e.target.selectionStart;
                        const end = e.target.selectionEnd;
                        const text = e.target.value;
                        const hasSelection = start !== end;

                        let type = '';
                        if (e.key === 'b') type = 'bold';
                        else if (e.key === 'i') type = 'italic';
                        else if (e.key === 'u') type = 'underline';

                        if (type) {
                            e.preventDefault();

                            const before = text.substring(0, start);
                            const after = text.substring(end);
                            const selection = text.substring(start, end);

                            let newContent = text;
                            let newSelectionStart = start;
                            let newSelectionEnd = end;

                            const getStarCount = (str, isEnd) => {
                                const match = isEnd ? str.match(/(\*+)$/) : str.match(/^(\*+)/);
                                return match ? match[1].length : 0;
                            };

                            if (type === 'underline') {
                                const token = '__';
                                // Check Context (surrounded by __)
                                if (before.endsWith(token) && after.startsWith(token)) {
                                    newContent = before.slice(0, -2) + selection + after.slice(2);
                                    newSelectionStart -= 2;
                                    newSelectionEnd -= 2;
                                }
                                // Check Selection (wrapped in __)
                                else if (selection.startsWith(token) && selection.endsWith(token)) {
                                    newContent = before + selection.slice(2, -2) + after;
                                    newSelectionEnd -= 4;
                                }
                                // Add
                                else {
                                    newContent = before + token + selection + token + after;
                                    newSelectionStart += 2;
                                    newSelectionEnd += 2;
                                }
                            } else {
                                // Bold and Italic share '*' key
                                const checkBold = type === 'bold';
                                const contextBeforeCount = getStarCount(before, true);
                                const contextAfterCount = getStarCount(after, false);
                                const selectionStartCount = getStarCount(selection, false);
                                const selectionEndCount = getStarCount(selection, true);

                                // Logic for Bold (needs 2 stars)
                                // Logic for Italic (needs 1 star, toggles on odd counts)

                                let action = 'add'; // or 'remove'
                                let scope = 'selection'; // or 'context'

                                // Priority 1: Context (Simpler for users just clicking in/out)
                                // bold: remove if >= 2. italic: remove if odd.
                                let contextHasMatch = false;
                                if (checkBold) {
                                    if (contextBeforeCount >= 2 && contextAfterCount >= 2) contextHasMatch = true;
                                } else {
                                    // Italic: toggle if we are "inside" an odd number of stars relative to base.
                                    // Actually, just check edges. If edges are odd -> we consider it italic.
                                    // If edges are even (0, 2, 4), we consider it NOT italic (or bold-only).
                                    // WAIT: 2 is NOT italic. 3 is Bold+Italic.
                                    // So remove if count % 2 !== 0.
                                    if (contextBeforeCount % 2 !== 0 && contextAfterCount % 2 !== 0) contextHasMatch = true;
                                }

                                if (contextHasMatch) {
                                    scope = 'context';
                                    action = 'remove';
                                } else {
                                    // Priority 2: Selection Content
                                    let selectionHasMatch = false;
                                    if (checkBold) {
                                        if (selectionStartCount >= 2 && selectionEndCount >= 2) selectionHasMatch = true;
                                    } else {
                                        if (selectionStartCount % 2 !== 0 && selectionEndCount % 2 !== 0) selectionHasMatch = true;
                                    }

                                    if (selectionHasMatch) {
                                        scope = 'selection';
                                        action = 'remove';
                                    }
                                }

                                const token = checkBold ? '**' : '*';
                                const len = token.length;

                                if (action === 'remove') {
                                    if (scope === 'context') {
                                        newContent = before.slice(0, -len) + selection + after.slice(len);
                                        newSelectionStart -= len;
                                        newSelectionEnd -= len;
                                    } else {
                                        newContent = before + selection.slice(len, -len) + after;
                                        newSelectionEnd -= (len * 2);
                                    }
                                } else {
                                    newContent = before + token + selection + token + after;
                                    newSelectionStart += len;
                                    newSelectionEnd += len;
                                }
                            }

                            updateBlock(phaseId, activityId, block.id, 'content', newContent);

                            // Trying to preserve cursor/selection, though React rerender might fight us.
                            // Since we have controlled input, the best bet is requestAnimationFrame
                            requestAnimationFrame(() => {
                                const el = e.target;
                                el.selectionStart = newSelectionStart;
                                el.selectionEnd = newSelectionEnd;
                            });
                        }
                    }
                }}
                placeholder={block.variant === 'image' ? "Image URL..." : "Content..."}
            />

            {block.variant === 'image' && (
                <div className="mb-2">
                    {block.content ? (
                        <div className="relative w-full h-32 bg-gray-100 dark:bg-gray-900 rounded overflow-hidden flex items-center justify-center border border-gray-200 dark:border-gray-700">
                            <img src={block.content} alt="Preview" className="h-full object-contain" onError={(e) => e.target.style.display = 'none'} />
                            <div className="absolute bottom-1 right-1 text-xs bg-black/50 text-white px-1 rounded">Preview</div>
                        </div>
                    ) : (
                        <div className="text-xs text-gray-400 italic">Enter a valid URL to preview</div>
                    )}
                </div>
            )}

            {/* Options */}
            <div className="text-xs text-gray-400 dark:text-gray-500 flex flex-wrap gap-4 items-center">
                {block.type === 'digital' && block.variant === 'timer' && (
                    <label className="flex items-center gap-1">
                        Seconds:
                        <input type="number" className="w-12 border dark:border-gray-600 dark:bg-gray-900 dark:text-white rounded px-1" value={block.options?.durationSeconds || 0}
                            onChange={(e) => updateBlockOptions(phaseId, activityId, block.id, 'durationSeconds', parseInt(e.target.value))} />
                    </label>
                )}
                {block.type === 'digital' && block.variant === 'input' && (
                    <label className="flex items-center gap-1">
                        Lines:
                        <input
                            type="number"
                            className="w-12 border dark:border-gray-600 dark:bg-gray-900 dark:text-white rounded px-1"
                            value={block.options?.lines || 1}
                            onChange={(e) => updateBlockOptions(phaseId, activityId, block.id, 'lines', parseInt(e.target.value))}
                        />
                    </label>
                )}
                {block.type === 'digital' && block.variant === 'dropdown' && (
                    <label className="flex items-center gap-1">
                        Options (comma separated):
                        <input
                            type="text"
                            className="w-48 border dark:border-gray-600 dark:bg-gray-900 dark:text-white rounded px-1"
                            value={itemsInput}
                            onChange={handleItemsChange}
                            onBlur={handleItemsBlur}
                            placeholder="Option 1, Option 2, or Item {1-10}"
                        />
                    </label>
                )}
                {block.type === 'digital' && block.variant === 'multiselect' && (
                    <label className="flex items-center gap-1">
                        Options (comma separated):
                        <input
                            type="text"
                            className="w-48 border dark:border-gray-600 dark:bg-gray-900 dark:text-white rounded px-1"
                            value={itemsInput}
                            onChange={handleItemsChange}
                            onBlur={handleItemsBlur}
                            placeholder="Option 1, Option 2..."
                        />
                    </label>
                )}
                {block.type === 'digital' && block.variant === 'scale' && (
                    <>
                        <label className="flex items-center gap-1">
                            Min:
                            <input type="number" className="w-12 border dark:border-gray-600 dark:bg-gray-900 dark:text-white rounded px-1" value={block.options?.min || 1}
                                onChange={(e) => updateBlockOptions(phaseId, activityId, block.id, 'min', parseInt(e.target.value))} />
                        </label>
                        <label className="flex items-center gap-1">
                            Max:
                            <input type="number" className="w-12 border dark:border-gray-600 dark:bg-gray-900 dark:text-white rounded px-1" value={block.options?.max || 10}
                                onChange={(e) => updateBlockOptions(phaseId, activityId, block.id, 'max', parseInt(e.target.value))} />
                        </label>
                        <label className="flex items-center gap-1">
                            Step:
                            <input type="number" className="w-12 border dark:border-gray-600 dark:bg-gray-900 dark:text-white rounded px-1" value={block.options?.step || 1}
                                onChange={(e) => updateBlockOptions(phaseId, activityId, block.id, 'step', parseInt(e.target.value))} />
                        </label>
                    </>
                )}
                {block.type === 'digital' && block.variant === 'datetime' && (
                    <label className="flex items-center gap-1 cursor-pointer hover:text-gray-600 dark:hover:text-gray-300">
                        <input
                            type="checkbox"
                            className="rounded border-gray-300 dark:border-gray-600 text-blue-600 focus:ring-blue-500 dark:bg-gray-900"
                            checked={block.options?.includeTime || false}
                            onChange={(e) => updateBlockOptions(phaseId, activityId, block.id, 'includeTime', e.target.checked)}
                        />
                        Include Time
                    </label>
                )}
                {block.type === 'digital' && block.variant === 'dropdown' && (
                    <label className="flex items-center gap-1 cursor-pointer hover:text-gray-600 dark:hover:text-gray-300">
                        <input
                            type="checkbox"
                            className="rounded border-gray-300 dark:border-gray-600 text-blue-600 focus:ring-blue-500 dark:bg-gray-900"
                            checked={block.options?.allowCustomInput || false}
                            onChange={(e) => updateBlockOptions(phaseId, activityId, block.id, 'allowCustomInput', e.target.checked)}
                        />
                        Allow Custom Input
                    </label>
                )}
                {block.type === 'digital' && ['input', 'checkbox', 'dropdown', 'multiselect', 'scale', 'datetime'].includes(block.variant) && (
                    <label className="flex items-center gap-1 cursor-pointer hover:text-gray-600 dark:hover:text-gray-300">
                        <input
                            type="checkbox"
                            className="rounded border-gray-300 dark:border-gray-600 text-blue-600 focus:ring-blue-500 dark:bg-gray-900"
                            checked={block.options?.required || false}
                            onChange={(e) => updateBlockOptions(phaseId, activityId, block.id, 'required', e.target.checked)}
                        />
                        Required
                    </label>
                )}
            </div>
        </div>
    );
};

export default BlockEditor;
