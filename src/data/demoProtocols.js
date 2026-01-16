
// Use Vite's import.meta.glob to load all JSON files from the demos directory
const demoFiles = import.meta.glob('./demos/*.json', { eager: true });

// Transform the object { path: module } into an array of protocol objects
export const demoProtocols = Object.values(demoFiles).map(module => {
    // Each module is the JSON content itself (default export or the object itself for JSON)
    // Note: With import.meta.glob eager: true, and .json files, the module is the parsed JSON.
    const protocol = module.default || module; // Handle potential default export or direct object

    return {
        name: protocol.title || "Untitled Protocol",
        description: protocol.description || "No description provided.",
        data: protocol
    };
});
