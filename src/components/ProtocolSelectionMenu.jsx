import React, { useState } from 'react';
import { demoProtocols } from '../data/demoProtocols';

const ProtocolSelectionMenu = ({ onProtocolLoaded, onCancel }) => {
    const [error, setError] = useState(null);

    const fileInputRef = React.useRef(null);

    const handleOpenFile = async () => {
        // Try File System Access API first
        if ('showOpenFilePicker' in window) {
            try {
                const [handle] = await window.showOpenFilePicker({
                    types: [{
                        description: 'JSON Protocols',
                        accept: { 'application/json': ['.json'] }
                    }],
                    multiple: false
                });

                const file = await handle.getFile();
                const text = await file.text();

                try {
                    const json = JSON.parse(text);
                    if (json && json.phases && Array.isArray(json.phases)) {
                        onProtocolLoaded(json, handle); // Pass handle!
                        setError(null);
                    } else {
                        setError("Invalid Protocol File: Must contain a 'phases' array.");
                    }
                } catch (err) {
                    setError("Error parsing JSON: " + err.message);
                }
                return;
            } catch (err) {
                // User cancelled or API Error
                if (err.name !== 'AbortError') {
                    console.warn("File System Access API failed, falling back to input", err);
                    alert("Notice: Direct file editing was blocked or failed.\n\nSwitching to 'Download Mode'.\n- 'Save' will now download a new file.");
                    // Fallthrough to legacy input
                } else {
                    return; // User cancelled
                }
            }
        } else {
            if (!window.isSecureContext) {
                alert("Notice: Direct file editing is disabled because you are using an insecure connection (HTTP via IP).\n\nTo enable 'Notepad-style' saving:\n- Access via 'http://localhost:5173' if on this machine.\n- Or configure HTTPS for remote access.\n\nSwitching to 'Download Mode' for now.");
            } else {
                alert("Notice: This browser (e.g. Firefox) does not support direct file editing.\n\nTo use 'Notepad-style' saving, please use a Chromium-based browser like:\n- Google Chrome\n- Microsoft Edge\n\nContinuing in 'Download Mode' (Save will download new files).");
            }
        }

        // Fallback to hidden file input
        fileInputRef.current?.click();
    };

    const handleFileUpload = (event) => {
        const file = event.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const json = JSON.parse(e.target.result);
                // Basic Validation for new structure
                if (json && json.phases && Array.isArray(json.phases)) {
                    onProtocolLoaded(json, null); // No handle in fallback
                    setError(null);
                } else {
                    setError("Invalid Protocol File: Must contain a 'phases' array.");
                }
            } catch (err) {
                setError("Error parsing JSON: " + err.message);
            }
        };
        reader.readAsText(file);
    };

    return (
        <div className="min-h-screen bg-gray-100 dark:bg-gray-900 flex flex-col items-center justify-center p-8 font-sans text-gray-900 dark:text-white transition-colors duration-300">
            <div className="bg-white dark:bg-gray-800 p-8 rounded-xl shadow-xl max-w-md w-full text-center transition-colors duration-300">
                <h1 className="text-2xl font-bold mb-2">Setup Session</h1>
                <p className="text-gray-500 dark:text-gray-400 mb-8">Load a protocol to begin.</p>

                <div className="space-y-4">
                    <div onClick={handleOpenFile} className="cursor-pointer group">
                        <div className="w-full border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-6 group-hover:border-blue-500 dark:group-hover:border-blue-400 group-hover:bg-blue-50 dark:group-hover:bg-blue-900/20 transition-colors">
                            <span className="text-blue-600 dark:text-blue-400 font-medium">Open Protocol (.json)</span>
                        </div>
                        <input
                            ref={fileInputRef}
                            type="file"
                            accept=".json"
                            onChange={handleFileUpload}
                            className="hidden"
                        />
                    </div>

                    <div className="relative flex py-2 items-center">
                        <div className="flex-grow border-t border-gray-200 dark:border-gray-700"></div>
                        <span className="flex-shrink mx-4 text-gray-400 text-xs uppercase">Or</span>
                        <div className="flex-grow border-t border-gray-200 dark:border-gray-700"></div>
                    </div>

                    <div className="space-y-2">
                        <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider text-left mb-2">Select a Demo Protocol:</h3>
                        {demoProtocols.map((demo, idx) => (
                            <button
                                key={idx}
                                onClick={() => onProtocolLoaded(demo.data)}
                                className="w-full text-left p-4 bg-gray-50 dark:bg-gray-700 hover:bg-white dark:hover:bg-gray-600 hover:shadow-md border border-gray-200 dark:border-gray-600 rounded-lg transition-all group"
                            >
                                <div className="font-bold text-gray-800 dark:text-gray-100 group-hover:text-blue-600 dark:group-hover:text-blue-400">{demo.name}</div>
                                <div className="text-sm text-gray-500 dark:text-gray-300">{demo.description}</div>
                            </button>
                        ))}
                    </div>
                </div>

                {error && (
                    <div className="mt-6 p-3 bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 text-sm rounded border border-red-200 dark:border-red-800">
                        {error}
                    </div>
                )}

                <div className="mt-8 pt-6 border-t border-gray-100 dark:border-gray-700">
                    <button onClick={onCancel} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 text-sm">
                        Cancel & Return Home
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ProtocolSelectionMenu;
