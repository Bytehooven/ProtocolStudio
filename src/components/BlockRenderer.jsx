import React from 'react';
import { Mic, AlertTriangle, CheckSquare, Info, Clock, Type, Calendar, List, Sliders } from 'lucide-react';

const BlockRenderer = ({ block, state, onUpdate }) => {
    const { type, variant, content, options } = block;
    const currentVal = state?.value;
    const isCompleted = state?.completed;
    const timerSeconds = state?.timerSeconds ?? options?.durationSeconds ?? 0;
    const isTimerRunning = state?.isTimerRunning;

    // Helper to format rich text (Bold, Italic, Underline)
    const formatRichText = (text) => {
        if (!text) return text;

        const processItalic = (textOrArray) => {
            if (Array.isArray(textOrArray)) return textOrArray.map((item, i) => <React.Fragment key={i}>{processItalic(item)}</React.Fragment>);
            if (typeof textOrArray !== 'string') return textOrArray;

            // Italic
            const parts = textOrArray.split(/(\*.*?\*)/g);
            return parts.map((part, i) => {
                if (part.startsWith('*') && part.endsWith('*') && part.length >= 2) {
                    return <em key={`i-${i}`} className="italic">{part.slice(1, -1)}</em>;
                }
                return part;
            });
        };

        const processUnderline = (textOrArray) => {
            if (Array.isArray(textOrArray)) return textOrArray.map((item, i) => <React.Fragment key={i}>{processUnderline(item)}</React.Fragment>);
            if (typeof textOrArray !== 'string') return textOrArray;

            // Underline
            const parts = textOrArray.split(/(__.*?__)/g);
            return parts.map((part, i) => {
                if (part.startsWith('__') && part.endsWith('__') && part.length >= 4) {
                    return <u key={`u-${i}`} className="underline decoration-1 underline-offset-2">{processItalic(part.slice(2, -2))}</u>;
                }
                return processItalic(part);
            });
        };

        const processBold = (textOrArray) => {
            if (typeof textOrArray !== 'string') return textOrArray;

            // Bold
            const parts = textOrArray.split(/(\*\*.*?\*\*)/g);
            return parts.map((part, i) => {
                if (part.startsWith('**') && part.endsWith('**') && part.length >= 4) {
                    return <strong key={`b-${i}`} className="font-bold">{processUnderline(part.slice(2, -2))}</strong>;
                }
                return processUnderline(part);
            });
        };

        return processBold(text);
    };

    // Render content based on type/variant
    const renderContent = () => {
        switch (type) {
            case 'inform':
                if (variant === 'note') {
                    return (
                        <div className="flex items-start gap-3 p-4 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-md transition-colors">
                            <Info className="w-5 h-5 text-gray-500 dark:text-gray-400 mt-0.5 flex-shrink-0" />
                            <div className="text-gray-700 dark:text-gray-300 italic">{formatRichText(content)}</div>
                        </div>
                    );
                }
                if (variant === 'alert') {
                    return (
                        <div className="flex items-start gap-3 p-4 bg-yellow-50 dark:bg-yellow-900/20 border-l-4 border-yellow-500 rounded-r-md transition-colors">
                            <AlertTriangle className="w-5 h-5 text-yellow-600 dark:text-yellow-500 mt-0.5 flex-shrink-0" />
                            <div className="text-yellow-900 dark:text-yellow-100">{formatRichText(content)}</div>
                        </div>
                    );
                }
                break;

            case 'media':
                if (variant === 'image') {
                    return (
                        <div className="my-4">
                            <img
                                src={content}
                                alt="Protocol Media"
                                className="max-w-full h-auto rounded-lg shadow-sm border border-gray-200 dark:border-gray-700"
                            />
                            {options?.caption && (
                                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 text-center italic">
                                    {formatRichText(options.caption)}
                                </p>
                            )}
                        </div>
                    );
                }
                break;

            case 'verbal':
                if (variant === 'script') {
                    return (
                        <div className="flex flex-col gap-2 p-6 bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-lg shadow-sm transition-colors">
                            <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400 mb-2">
                                <Mic className="w-6 h-6" />
                                <span className="text-xs font-semibold uppercase tracking-wider">Verbal Script</span>
                            </div>
                            <div className="text-2xl font-serif text-gray-900 dark:text-gray-100 leading-relaxed">
                                "{formatRichText(content)}"
                            </div>
                        </div>
                    );
                }
                // Fallback for other verbal variants like bullets
                return (
                    <div className="p-4 bg-blue-50 dark:bg-blue-900/20 text-blue-900 dark:text-blue-100 rounded-md transition-colors">
                        <div className="font-semibold mb-2 flex items-center gap-2">
                            <Mic className="w-4 h-4" />
                            {formatRichText(content)}
                        </div>
                        {options?.bullets && (
                            <ul className="list-disc list-inside space-y-1 ml-1">
                                {options.bullets.map((b, i) => <li key={i}>{formatRichText(b)}</li>)}
                            </ul>
                        )}
                    </div>
                );

            case 'procedural':
                if (variant === 'action') {
                    return (
                        <div className="flex items-start gap-4 p-5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-sm transition-colors">
                            <CheckSquare className="w-6 h-6 text-green-600 dark:text-green-500 mt-0.5 flex-shrink-0" />
                            <div className="text-lg font-bold text-gray-800 dark:text-gray-200">{formatRichText(content)}</div>
                        </div>
                    );
                }
                break;

            case 'digital':
                if (variant === 'input') {
                    return (
                        <div className="p-4 border border-gray-200 dark:border-gray-700 rounded-md bg-white dark:bg-gray-800 transition-colors">
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 flex items-center gap-2">
                                <Type className="w-4 h-4" />
                                {formatRichText(content)}
                                {options?.required && <span className="text-red-500 font-bold">*</span>}
                            </label>
                            {options?.lines ? (
                                <textarea
                                    className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-shadow bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500"
                                    rows={options.lines}
                                    placeholder={options?.placeholder || "Enter text..."}
                                    value={currentVal || ''}
                                    onChange={(e) => onUpdate(block.id, { value: e.target.value })}
                                />
                            ) : (
                                <input
                                    type="text"
                                    className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-shadow bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500"
                                    placeholder={options?.placeholder || "Enter text..."}
                                    value={currentVal || ''}
                                    onChange={(e) => onUpdate(block.id, { value: e.target.value })}
                                />
                            )}
                        </div>
                    )
                }
                if (variant === 'timer') {
                    return (
                        <div className="p-4 border border-gray-200 dark:border-gray-700 rounded-md bg-white dark:bg-gray-800 flex items-center justify-between transition-colors">
                            <span className="font-medium text-gray-700 dark:text-gray-300">{formatRichText(content)}</span>
                            <button
                                onClick={() => {
                                    if (!isTimerRunning && state?.timerSeconds === undefined) {
                                        onUpdate(block.id, {
                                            isTimerRunning: true,
                                            timerSeconds: timerSeconds,
                                            value: "Timer Started at " + new Date().toLocaleTimeString()
                                        });
                                    } else if (!isTimerRunning) {
                                        // Resuming
                                        onUpdate(block.id, {
                                            isTimerRunning: true,
                                            value: "Timer Started at " + new Date().toLocaleTimeString()
                                        });
                                    } else {
                                        onUpdate(block.id, { isTimerRunning: !isTimerRunning });
                                    }
                                }}
                                className={`flex items-center gap-2 px-4 py-2 rounded font-mono font-bold transition-colors ${isTimerRunning
                                    ? 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 hover:bg-red-200 dark:hover:bg-red-900/50'
                                    : 'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-600'
                                    }`}>
                                <Clock className={`w-4 h-4 ${isTimerRunning ? 'animate-pulse' : ''}`} />
                                {isTimerRunning ? '⏸' : '⏱️'} {Math.floor(timerSeconds / 60).toString().padStart(2, '0')}:{(timerSeconds % 60).toString().padStart(2, '0')}
                            </button>
                        </div>
                    )
                }
                if (variant === 'checkbox') {
                    return (
                        <div
                            onClick={() => onUpdate(block.id, { completed: !isCompleted })}
                            className={`flex items-center gap-3 p-4 rounded-md border cursor-pointer transition-colors ${isCompleted ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800' : 'bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                                }`}
                        >
                            <div className={`w-5 h-5 border-2 rounded flex items-center justify-center transition-colors ${isCompleted ? 'bg-green-500 border-green-500 dark:border-green-500' : 'bg-white dark:bg-gray-700 border-gray-400 dark:border-gray-500'
                                }`}>
                                {isCompleted && <CheckSquare className="w-3.5 h-3.5 text-white" />}
                            </div>
                            <span className={`font-medium ${isCompleted ? 'text-green-900 dark:text-green-400 line-through opacity-70' : 'text-gray-900 dark:text-gray-200'}`}>
                                {formatRichText(content)}
                                {options?.required && <span className="text-red-500 font-bold ml-1">*</span>}
                            </span>
                        </div>
                    )
                }
                if (variant === 'scale') {
                    const min = options?.min || 1;
                    const max = options?.max || 10;
                    const step = options?.step || 1;

                    return (
                        <div className="p-4 border border-gray-200 dark:border-gray-700 rounded-md bg-white dark:bg-gray-800 transition-colors">
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-4 flex items-center gap-2">
                                <Sliders className="w-4 h-4" />
                                {formatRichText(content)}
                                {options?.required && <span className="text-red-500 font-bold">*</span>}
                            </label>
                            <div className="flex items-center gap-4">
                                <span className="text-xs font-mono text-gray-500">{min}</span>
                                <input
                                    type="range"
                                    min={min}
                                    max={max}
                                    step={step}
                                    className="flex-grow h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer dark:bg-gray-700"
                                    value={currentVal || min}
                                    onChange={(e) => onUpdate(block.id, { value: parseInt(e.target.value) })}
                                />
                                <span className="text-xs font-mono text-gray-500">{max}</span>
                                <span className="min-w-[30px] text-center font-bold text-blue-600 dark:text-blue-400">
                                    {currentVal || min}
                                </span>
                            </div>
                        </div>
                    );
                }

                if (variant === 'datetime') {
                    const includeTime = options?.includeTime;
                    const inputType = includeTime ? 'datetime-local' : 'date';

                    return (
                        <div className="p-4 border border-gray-200 dark:border-gray-700 rounded-md bg-white dark:bg-gray-800 transition-colors">
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 flex items-center gap-2">
                                <Calendar className="w-4 h-4" />
                                {formatRichText(content)}
                                {options?.required && <span className="text-red-500 font-bold">*</span>}
                            </label>
                            <input
                                type={inputType}
                                className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500"
                                value={currentVal || ''}
                                onChange={(e) => onUpdate(block.id, { value: e.target.value })}
                            />
                        </div>
                    );
                }

                if (variant === 'multiselect') {
                    const items = options?.items || [];
                    const selected = Array.isArray(currentVal) ? currentVal : [];

                    const toggleItem = (item) => {
                        const newSelection = selected.includes(item)
                            ? selected.filter(i => i !== item)
                            : [...selected, item];
                        onUpdate(block.id, { value: newSelection });
                    };

                    return (
                        <div className="p-4 border border-gray-200 dark:border-gray-700 rounded-md bg-white dark:bg-gray-800 transition-colors">
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 flex items-center gap-2">
                                <List className="w-4 h-4" />
                                {formatRichText(content)}
                                {options?.required && <span className="text-red-500 font-bold">*</span>}
                            </label>
                            <div className="flex flex-col gap-2 mt-2">
                                {items.map((item, idx) => {
                                    const isSelected = selected.includes(item);
                                    return (
                                        <div
                                            key={idx}
                                            onClick={() => toggleItem(item)}
                                            className={`flex items-center gap-2 p-2 rounded cursor-pointer border transition-colors ${isSelected
                                                    ? 'bg-blue-50 dark:bg-blue-900/30 border-blue-200 dark:border-blue-800'
                                                    : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700'
                                                }`}
                                        >
                                            <div className={`w-4 h-4 border rounded flex items-center justify-center ${isSelected ? 'bg-blue-500 border-blue-500' : 'border-gray-400 dark:border-gray-500'
                                                }`}>
                                                {isSelected && <CheckSquare className="w-3 h-3 text-white" />}
                                            </div>
                                            <span className="text-gray-800 dark:text-gray-200">{item}</span>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    );
                }

                if (variant === 'dropdown') {
                    const isCustom = options?.allowCustomInput;
                    const items = options?.items || [];

                    // Simple Combobox Logic
                    // We only render the combobox if isCustom is true, else standard select
                    if (isCustom) {
                        const [isOpen, setIsOpen] = React.useState(false);
                        const [searchText, setSearchText] = React.useState(currentVal || '');

                        // Sync searchText with props
                        React.useEffect(() => {
                            if (currentVal !== undefined) setSearchText(currentVal);
                        }, [currentVal]);

                        // Filter items based on input, but show ALL on click if empty or just focused
                        const filtered = items.filter(item =>
                            item.toLowerCase().includes(searchText.toLowerCase())
                        );

                        // If searchText matches an item exactly, we still might want to see others 
                        // But usually we show filtered list. If text is empty, show all.
                        const displayItems = searchText ? filtered : items;

                        return (
                            <div className="p-4 border border-gray-200 dark:border-gray-700 rounded-md bg-white dark:bg-gray-800 transition-colors">
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 flex items-center gap-2">
                                    <Type className="w-4 h-4" />
                                    {formatRichText(content)}
                                    {options?.required && <span className="text-red-500 font-bold">*</span>}
                                </label>
                                <div className="relative group">
                                    <input
                                        type="text"
                                        className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-shadow bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500"
                                        placeholder={options?.placeholder || "Select or type..."}
                                        value={searchText}
                                        onChange={(e) => {
                                            setSearchText(e.target.value);
                                            onUpdate(block.id, { value: e.target.value });
                                            setIsOpen(true);
                                        }}
                                        onFocus={() => setIsOpen(true)}
                                        // Delay blur to allow clicking options
                                        onBlur={() => setTimeout(() => setIsOpen(false), 200)}
                                    />
                                    {isOpen && (displayItems.length > 0 || !searchText) && (
                                        <div className="absolute z-10 w-full mt-1 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-md shadow-lg max-h-60 overflow-auto">
                                            {displayItems.length > 0 ? displayItems.map((item, idx) => (
                                                <div
                                                    key={idx}
                                                    className="p-2 hover:bg-blue-50 dark:hover:bg-blue-900/30 cursor-pointer text-gray-800 dark:text-gray-200"
                                                    onMouseDown={(e) => {
                                                        e.preventDefault(); // Prevent blur
                                                        onUpdate(block.id, { value: item });
                                                        setSearchText(item);
                                                        setIsOpen(false);
                                                    }}
                                                >
                                                    {item}
                                                </div>
                                            )) : (
                                                <div className="p-2 text-gray-400 italic text-sm">No matching options (you can still type this)</div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            </div>
                        );
                    }

                    return (
                        <div className="p-4 border border-gray-200 dark:border-gray-700 rounded-md bg-white dark:bg-gray-800 transition-colors">
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 flex items-center gap-2">
                                <Type className="w-4 h-4" />
                                {formatRichText(content)}
                                {options?.required && <span className="text-red-500 font-bold">*</span>}
                            </label>
                            <select
                                className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-shadow bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100"
                                value={currentVal || ''}
                                onChange={(e) => onUpdate(block.id, { value: e.target.value })}
                            >
                                <option value="" disabled className="text-gray-400">{options?.placeholder || "Select an option..."}</option>
                                {options?.items?.map((item, index) => (
                                    <option key={index} value={item} className="text-gray-900 dark:text-gray-100">
                                        {item}
                                    </option>
                                ))}
                            </select>
                        </div>
                    )
                }
                break;

            default:
                break;
        }

        // Fallback
        return (
            <div className="p-4 border border-red-200 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 rounded-md transition-colors">
                Unknown Block Type: {type} / {variant}
                <div className="text-sm mt-1">{formatRichText(content)}</div>
            </div>
        );
    };

    return (
        <div className="w-full mb-4">
            {renderContent()}
        </div>
    );
};



export default BlockRenderer;
