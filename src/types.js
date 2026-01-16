/**
 * @typedef {Object} Block
 * @property {string} id - Unique identifier for the block
 * @property {'inform' | 'verbal' | 'procedural' | 'digital' | 'media'} type - High-level category
 * @property {string} variant - Specific display style (e.g. 'scale', 'multiselect', 'datetime')
 * @property {string} content - The main text content to display
 * @property {Object} [options] - Optional configuration (icons, priority, default values)
 */

/**
 * @typedef {Object} Activity
 * @property {string} id - Unique identifier
 * @property {string} title - Helper text for navigation
 * @property {Block[]} blocks - The list of steps in this activity
 */

/**
 * @typedef {Object} Phase
 * @property {string} id - Unique identifier
 * @property {string} title - High level section (e.g. "Pre-Test")
 * @property {Activity[]} activities - List of activities in this phase
 */

/**
 * @typedef {Object} Protocol
 * @property {string} id - Unique identifier
 * @property {string} title - Name of the research protocol
 * @property {Phase[]} phases - Top level organization
 */
