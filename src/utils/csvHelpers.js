import Papa from 'papaparse';

/**
 * Generates a simple unique ID if crypto.randomUUID is not available (e.g. older environments),
 * though most modern browsers and Node support it.
 */
const generateId = () => {
    if (typeof crypto !== 'undefined' && crypto.randomUUID) {
        return crypto.randomUUID();
    }
    return 'id-' + Math.random().toString(36).substr(2, 9);
};

/**
 * Flattens a Protocol object into an array of objects suitable for CSV.
 * Columns are ordered to be human-friendly for Excel editing.
 */
export const protocolToCsv = (protocol) => {
    const rows = [];

    // Helper to format array options (bullets, items)
    const formatArray = (arr) => Array.isArray(arr) ? arr.join('; ') : '';

    if (!protocol.phases || protocol.phases.length === 0) {
        return '';
    }

    protocol.phases.forEach(phase => {
        // If phase has no activities, we skip it for now as the CSV structure relies on blocks.
        // Future improvement: Handle empty phases if necessary.

        phase.activities.forEach(activity => {
            activity.blocks.forEach(block => {
                rows.push({
                    // HUMAN READABLE SECTION (Left side)
                    'Phase Title': phase.title,
                    'Activity Title': activity.title,
                    'Type': block.type,
                    'Variant': block.variant,
                    'Content': block.content || '',

                    // OPTIONS SECTION
                    'Option: Required': block.options?.required ? 'TRUE' : 'FALSE',
                    'Option: Placeholder': block.options?.placeholder || '',
                    'Option: Duration': block.options?.durationSeconds || '',
                    'Option: Bullets': formatArray(block.options?.bullets),
                    'Option: Items': formatArray(block.options?.items),
                    'Option: Allow Custom': block.options?.allowCustomInput ? 'TRUE' : 'FALSE',
                    'Option: Icon': block.options?.icon || '',
                    'Option: Priority': block.options?.priority || '',

                    // SYSTEM ID SECTION (Right side - less important for editing)
                    'Phase ID': phase.id,
                    'Activity ID': activity.id,
                    'Block ID': block.id
                });
            });

            // Handle empty activity (no blocks)
            if (activity.blocks.length === 0) {
                rows.push({
                    'Phase Title': phase.title,
                    'Activity Title': activity.title,
                    'Type': 'EMPTY_ACTIVITY_MARKER', // Special marker or just leave empty? specific marker helps debug
                    'Variant': '',
                    'Content': '',
                    // ... others empty
                    'Phase ID': phase.id,
                    'Activity ID': activity.id,
                    'Block ID': ''
                });
            }
        });

        // Handle empty phase (no activities)
        if (phase.activities.length === 0) {
            rows.push({
                'Phase Title': phase.title,
                'Activity Title': '',
                'Phase ID': phase.id,
                'Activity ID': '',
                // ... others empty
            });
        }
    });

    return Papa.unparse(rows, {
        columns: [
            'Phase Title', 'Activity Title', 'Type', 'Variant', 'Content',
            'Option: Required', 'Option: Placeholder', 'Option: Duration',
            'Option: Bullets', 'Option: Items', 'Option: Allow Custom',
            'Option: Icon', 'Option: Priority',
            'Phase ID', 'Activity ID', 'Block ID'
        ]
    });
};

/**
 * Reconstructs a Protocol object from a CSV string.
 * Supports "Forward Fill" for Phase/Activity titles to allow sparse Excel visual structure.
 * Auto-generates IDs if missing.
 */
export const csvToProtocol = (csvString, currentProtocolId, currentProtocolTitle) => {
    return new Promise((resolve, reject) => {
        Papa.parse(csvString, {
            header: true,
            skipEmptyLines: 'greedy', // skip lines that are just whitespace
            complete: (results) => {
                const rows = results.data;
                const phasesMap = new Map();

                // State for forward-fill
                let lastPhaseId = null;
                let lastPhaseTitle = null;
                let lastActivityId = null;
                let lastActivityTitle = null;

                rows.forEach((row, index) => {
                    // --- 1. RESOLVE PHASE ---
                    let phaseTitle = row['Phase Title']?.trim();
                    let phaseId = row['Phase ID']?.trim();

                    // If both missing, use last seen (Forward Fill)
                    if (!phaseTitle && !phaseId) {
                        if (lastPhaseId) {
                            phaseId = lastPhaseId;
                            phaseTitle = lastPhaseTitle;
                        } else {
                            // First row empty? valid skip or error. Let's skip.
                            return;
                        }
                    } else {
                        // New phase context defined
                        if (!phaseTitle) phaseTitle = 'Untitled Phase';
                        // If ID is missing but Title is present -> Generate new ID (or treat as new phase)
                        // But wait, if we have duplicate titles in different places? 
                        // For simplicity, we trust the flow. If title changes, it's a new phase if ID is missing.
                        if (!phaseId) {
                            // We need to keep consistent IDs for the same title if it appears contiguously?
                            // Actually, standard forward fill logic usually implies:
                            // If explicit text is there, it's a start of something.
                            // If we generate ID, we should generate it once for this "group".
                            phaseId = generateId();
                        }

                        // Update last seen
                        lastPhaseId = phaseId;
                        lastPhaseTitle = phaseTitle;
                        // Reset activity context when phase changes
                        lastActivityId = null;
                        lastActivityTitle = null;
                    }

                    if (!phasesMap.has(phaseId)) {
                        phasesMap.set(phaseId, {
                            id: phaseId,
                            title: phaseTitle,
                            activitiesMap: new Map(),
                            activities: []
                        });
                    }
                    const phase = phasesMap.get(phaseId);

                    // --- 2. RESOLVE ACTIVITY ---
                    let activityTitle = row['Activity Title']?.trim();
                    let activityId = row['Activity ID']?.trim();

                    if (!activityTitle && !activityId) {
                        if (lastActivityId) {
                            activityId = lastActivityId;
                            activityTitle = lastActivityTitle;
                        } else {
                            // Phase defined but no activity? Migh be a phase-only row or check blocks
                            // If block data is present, we need an activity.
                            if (row['Type'] || row['Content']) {
                                // Implicit "Untitled Activity"
                                activityTitle = 'Untitled Activity';
                                activityId = generateId();
                            } else {
                                return; // Just a phase definition row
                            }
                        }
                    } else {
                        // New activity context
                        if (!activityTitle) activityTitle = 'Untitled Activity';
                        if (!activityId) {
                            activityId = generateId();
                        }
                        lastActivityId = activityId;
                        lastActivityTitle = activityTitle;
                    }

                    if (!phase.activitiesMap.has(activityId)) {
                        const newActivity = {
                            id: activityId,
                            title: activityTitle,
                            blocks: []
                        };
                        phase.activitiesMap.set(activityId, newActivity);
                        phase.activities.push(newActivity);
                    }
                    const activity = phase.activitiesMap.get(activityId);

                    // --- 3. RESOLVE BLOCK ---
                    // If basic block data is missing, we might skip (unless it was just a structural row)
                    if (!row['Type'] && !row['Content']) return;
                    if (row['Type'] === 'EMPTY_ACTIVITY_MARKER') return; // Skip explicit empty markers

                    let blockId = row['Block ID']?.trim();
                    if (!blockId) blockId = generateId();

                    // Reconstruct Options
                    const options = {};
                    if (row['Option: Required']?.toUpperCase() === 'TRUE') options.required = true;
                    if (row['Option: Placeholder']) options.placeholder = row['Option: Placeholder'];
                    if (row['Option: Duration']) options.durationSeconds = parseInt(row['Option: Duration'], 10);
                    if (row['Option: Bullets']) options.bullets = row['Option: Bullets'].split(';').map(s => s.trim()).filter(s => s);
                    if (row['Option: Items']) options.items = row['Option: Items'].split(';').map(s => s.trim()).filter(s => s);
                    if (row['Option: Allow Custom']?.toUpperCase() === 'TRUE') options.allowCustomInput = true;
                    if (row['Option: Icon']) options.icon = row['Option: Icon'];
                    if (row['Option: Priority']) options.priority = row['Option: Priority'];

                    const block = {
                        id: blockId,
                        type: row['Type']?.toLowerCase(),
                        variant: row['Variant']?.toLowerCase(),
                        content: row['Content'] || '',
                        options: Object.keys(options).length > 0 ? options : undefined
                    };

                    activity.blocks.push(block);
                });

                // Final Assembly
                const phases = Array.from(phasesMap.values()).map(p => {
                    const { activitiesMap, ...cleanPhase } = p;
                    return cleanPhase;
                });

                resolve({
                    id: currentProtocolId,
                    title: currentProtocolTitle,
                    phases: phases
                });
            },
            error: (err) => {
                reject(err);
            }
        });
    });
};

