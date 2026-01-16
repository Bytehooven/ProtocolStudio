
import ExcelJS from 'exceljs';

/**
 * Generates a simple unique ID
 */
const generateId = () => {
    if (typeof crypto !== 'undefined' && crypto.randomUUID) {
        return crypto.randomUUID();
    }
    return 'id-' + Math.random().toString(36).substr(2, 9);
};

// Valid options for dropdowns
const VALID_TYPES = ['inform', 'verbal', 'procedural', 'digital'];
const VALID_VARIANTS = [
    'note', 'alert', // inform
    'script', 'bullets', // verbal
    'action', // procedural
    'checkbox', 'input', 'timer', 'dropdown' // digital
];

/**
 * Exports Protocol to an Excel Buffer with Data Validation
 */
export const protocolToExcel = async (protocol) => {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Protocol');

    // Define Columns
    worksheet.columns = [
        { header: 'Phase Title', key: 'phaseTitle', width: 25 },
        { header: 'Activity Title', key: 'activityTitle', width: 25 },
        { header: 'Type', key: 'type', width: 15 },
        { header: 'Variant', key: 'variant', width: 15 },
        { header: 'Content', key: 'content', width: 40 },

        { header: 'Option: Required', key: 'optRequired', width: 15 },
        { header: 'Option: Placeholder', key: 'optPlaceholder', width: 20 },
        { header: 'Option: Duration', key: 'optDuration', width: 15 },
        { header: 'Option: Bullets', key: 'optBullets', width: 25 },
        { header: 'Option: Items', key: 'optItems', width: 25 },
        { header: 'Option: Allow Custom', key: 'optAllowCustom', width: 15 },
        { header: 'Option: Icon', key: 'optIcon', width: 15 },
        { header: 'Option: Priority', key: 'optPriority', width: 15 },

        { header: 'Phase ID', key: 'phaseId', width: 20 },
        { header: 'Activity ID', key: 'activityId', width: 20 },
        { header: 'Block ID', key: 'blockId', width: 20 },
    ];

    // Headers Style
    worksheet.getRow(1).font = { bold: true };
    worksheet.views = [{ state: 'frozen', ySplit: 1 }];

    // Populate Rows
    if (protocol.phases) {
        protocol.phases.forEach(phase => {
            if (phase.activities.length === 0) {
                worksheet.addRow({
                    phaseTitle: phase.title,
                    phaseId: phase.id
                });
            }
            phase.activities.forEach(activity => {
                if (activity.blocks.length === 0) {
                    worksheet.addRow({
                        phaseTitle: phase.title,
                        activityTitle: activity.title,
                        type: 'EMPTY_ACTIVITY', // Marker
                        phaseId: phase.id,
                        activityId: activity.id
                    });
                }
                activity.blocks.forEach(block => {
                    const row = worksheet.addRow({
                        phaseTitle: phase.title,
                        activityTitle: activity.title,
                        type: block.type,
                        variant: block.variant,
                        content: block.content || '',

                        optRequired: block.options?.required ? 'TRUE' : 'FALSE',
                        optPlaceholder: block.options?.placeholder || '',
                        optDuration: block.options?.durationSeconds || '',
                        optBullets: Array.isArray(block.options?.bullets) ? block.options.bullets.join('; ') : '',
                        optItems: Array.isArray(block.options?.items) ? block.options.items.join('; ') : '',
                        optAllowCustom: block.options?.allowCustomInput ? 'TRUE' : 'FALSE',
                        optIcon: block.options?.icon || '',
                        optPriority: block.options?.priority || '',

                        phaseId: phase.id,
                        activityId: activity.id,
                        blockId: block.id
                    });
                });
            });
        });
    }

    // Apply Data Validation to entire columns (starting from row 2 to ... 1000?)
    // ExcelJS doesn't support "Whole Column" reference easily for validation, 
    // usually we apply to a large range.
    const maxRow = 1000;

    // Type Column (C -> 3)
    for (let i = 2; i <= maxRow; i++) {
        worksheet.getCell(`C${i}`).dataValidation = {
            type: 'list',
            allowBlank: true,
            formulae: [`"${VALID_TYPES.join(',')}"`],
            showErrorMessage: true,
            errorTitle: 'Invalid Type',
            error: 'Please select a valid block type from the list.'
        };

        // Variant Column (D -> 4)
        worksheet.getCell(`D${i}`).dataValidation = {
            type: 'list',
            allowBlank: true,
            formulae: [`"${VALID_VARIANTS.join(',')}"`], // Excel formula list
            showErrorMessage: true,
            errorTitle: 'Invalid Variant',
            error: 'Please select a valid variant.'
        };

        // Required Boolean (F -> 6)
        worksheet.getCell(`F${i}`).dataValidation = {
            type: 'list', allowBlank: true, formulae: ['"TRUE,FALSE"']
        };

        // Allow Custom Boolean (K -> 11)
        worksheet.getCell(`K${i}`).dataValidation = {
            type: 'list', allowBlank: true, formulae: ['"TRUE,FALSE"']
        };
    }

    const buffer = await workbook.xlsx.writeBuffer();
    return buffer;
};

/**
 * Imports Protocol from Excel Buffer
 */
export const excelToProtocol = async (arrayBuffer, currentProtocolId, currentProtocolTitle) => {
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.load(arrayBuffer);
    const worksheet = workbook.getWorksheet(1); // First sheet

    const rows = [];
    worksheet.eachRow((row, rowNumber) => {
        if (rowNumber === 1) return; // Skip header

        // ExcelJS row.values is 1-indexed? No, we can access by key if we defined columns, 
        // OR we can just access by index. 
        // Worksheet.columns defined above are for Writing. Reading raw sheet doesn't always map keys auto.
        // It's safer to access by Cell Index.
        // A=1, B=2, C=3, D=4, E=5...

        const getVal = (idx) => {
            const val = row.getCell(idx).value;
            // Handle Rich Text or Hyperlinks? ExcelJS sometimes returns structured object.
            if (val && typeof val === 'object') {
                if (val.text) return val.text;
                if (val.result) return val.result;
            }
            return (val === null || val === undefined) ? '' : String(val).trim();
        };

        rows.push({
            'Phase Title': getVal(1),
            'Activity Title': getVal(2),
            'Type': getVal(3),
            'Variant': getVal(4),
            'Content': getVal(5),

            'Option: Required': getVal(6),
            'Option: Placeholder': getVal(7),
            'Option: Duration': getVal(8),
            'Option: Bullets': getVal(9),
            'Option: Items': getVal(10),
            'Option: Allow Custom': getVal(11),
            'Option: Icon': getVal(12),
            'Option: Priority': getVal(13),

            'Phase ID': getVal(14),
            'Activity ID': getVal(15),
            'Block ID': getVal(16),
        });
    });

    // NOW APPLY FORWARD FILL LOGIC (Same as CSV)
    const phasesMap = new Map();
    let lastPhaseId = null, lastPhaseTitle = null;
    let lastActivityId = null, lastActivityTitle = null;

    rows.forEach(row => {
        // --- 1. RESOLVE PHASE ---
        let phaseTitle = row['Phase Title'];
        let phaseId = row['Phase ID'];

        if (!phaseTitle && !phaseId) {
            if (lastPhaseId) {
                phaseId = lastPhaseId;
                phaseTitle = lastPhaseTitle;
            } else return;
        } else {
            if (!phaseTitle) phaseTitle = 'Untitled Phase';
            if (!phaseId) phaseId = generateId();
            lastPhaseId = phaseId;
            lastPhaseTitle = phaseTitle;
            lastActivityId = null;
            lastActivityTitle = null;
        }

        if (!phasesMap.has(phaseId)) {
            phasesMap.set(phaseId, {
                id: phaseId, title: phaseTitle, activitiesMap: new Map(), activities: []
            });
        }
        const phase = phasesMap.get(phaseId);

        // --- 2. RESOLVE ACTIVITY ---
        let activityTitle = row['Activity Title'];
        let activityId = row['Activity ID'];

        if (!activityTitle && !activityId) {
            if (lastActivityId) {
                activityId = lastActivityId;
                activityTitle = lastActivityTitle;
            } else {
                if (row['Type'] || row['Content']) {
                    activityTitle = 'Untitled Activity';
                    activityId = generateId();
                } else return;
            }
        } else {
            if (!activityTitle) activityTitle = 'Untitled Activity';
            if (!activityId) activityId = generateId();
            lastActivityId = activityId;
            lastActivityTitle = activityTitle;
        }

        if (!phase.activitiesMap.has(activityId)) {
            const newActivity = { id: activityId, title: activityTitle, blocks: [] };
            phase.activitiesMap.set(activityId, newActivity);
            phase.activities.push(newActivity);
        }
        const activity = phase.activitiesMap.get(activityId);

        // --- 3. RESOLVE BLOCK ---
        if (!row['Type'] && !row['Content']) return;
        if (row['Type'] === 'EMPTY_ACTIVITY' || row['Type'] === 'EMPTY_ACTIVITY_MARKER') return;

        let blockId = row['Block ID'];
        if (!blockId) blockId = generateId();

        const options = {};
        if (row['Option: Required']?.toUpperCase() === 'TRUE') options.required = true;
        if (row['Option: Placeholder']) options.placeholder = row['Option: Placeholder'];
        if (row['Option: Duration']) options.durationSeconds = parseInt(row['Option: Duration'], 10);
        if (row['Option: Bullets']) options.bullets = row['Option: Bullets'].split(';').map(s => s.trim()).filter(s => s);
        if (row['Option: Items']) options.items = row['Option: Items'].split(';').map(s => s.trim()).filter(s => s);
        if (row['Option: Allow Custom']?.toUpperCase() === 'TRUE') options.allowCustomInput = true;
        if (row['Option: Icon']) options.icon = row['Option: Icon'];
        if (row['Option: Priority']) options.priority = row['Option: Priority'];

        activity.blocks.push({
            id: blockId,
            type: row['Type']?.toLowerCase(),
            variant: row['Variant']?.toLowerCase(),
            content: row['Content'],
            options: Object.keys(options).length > 0 ? options : undefined
        });
    });

    const phases = Array.from(phasesMap.values()).map(p => {
        const { activitiesMap, ...clean } = p;
        return clean;
    });

    return {
        id: currentProtocolId,
        title: currentProtocolTitle,
        phases
    };
};
