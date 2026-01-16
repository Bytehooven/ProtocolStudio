# Protocol Schema Guide

This document explains how to structure your Protocol JSON files for the Runner application.

## 1. Hierarchy Structure

 The protocol uses a **3-level hierarchy** to organize content:

1.  **Protocol**: The top-level object containing metadata (title, id) and the list of phases.
2.  **Phases**: High-level stages of the session (e.g., "Preparation", "Execution", "Debrief").
3.  **Activities**: Specific tasks or groups of blocks within a phase (e.g., "Room Setup", "Task 1").
4.  **Blocks**: The individual units of content (instructions, scripts, inputs).

### JSON Skeleton
```json
{
  "id": "unique-protocol-id",
  "title": "Protocol Title",
  "phases": [
    {
      "id": "phase-1",
      "title": "Phase Title",
      "activities": [
        {
          "id": "activity-1",
          "title": "Activity Title",
          "blocks": [
             // ... Block Objects go here ...
          ]
        }
      ]
    }
  ]
}
```

---

## 2. Block Types & Syntax

Each block must have an `id`, `type`, `variant`, and `content`. Some blocks also use an `options` object.

### A. Informational Blocks
Used for displaying static text or warnings.

**Type**: `inform`

*   **Variant**: `note` (Gray box, info icon)
    ```json
    {
      "id": "b1",
      "type": "inform",
      "variant": "note",
      "content": "Ensure the room is quiet."
    }
    ```
*   **Variant**: `alert` (Yellow box, warning icon)
    ```json
    {
      "id": "b2",
      "type": "inform",
      "variant": "alert",
      "content": "Do NOT turn off the machine yet."
    }
    ```

### B. Verbal Blocks
Used for things the moderator should say aloud.

**Type**: `verbal`

*   **Variant**: `script` (Prominent quote style)
    ```json
    {
      "id": "b3",
      "type": "verbal",
      "variant": "script",
      "content": "Welcome to the session. My name is..."
    }
    ```
*   **Variant**: `bullets` (List of talking points)
    ```json
    {
      "id": "b4",
      "type": "verbal",
      "variant": "bullets",
      "content": "Mention the following:",
      "options": {
        "bullets": ["Session duration", "Confidentiality", "Breaks"]
      }
    }
    ```

### C. Procedural Blocks
Used for actions the moderator must perform.

**Type**: `procedural`

*   **Variant**: `action` (Bold text with check icon)
    ```json
    {
      "id": "b5",
      "type": "procedural",
      "variant": "action",
      "content": "Hand the device to the participant."
    }
    ```

### D. Digital Blocks (Interactive)
Used for data collection during the session. These save their state to the exported CSV.

**Type**: `digital`

*   **Variant**: `checkbox` (Simple toggle)
    ```json
    {
      "id": "b6",
      "type": "digital",
      "variant": "checkbox",
      "content": "Participant passed the screening."
    }
    ```
*   **Variant**: `input` (Text field)
    ```json
    {
      "id": "b7",
      "type": "digital",
      "variant": "input",
      "content": "Participant ID:",
      "options": {
        "placeholder": "e.g., P001"
      }
    }
    ```
    *   *Option*: Add `"lines": 3` to `options` for a multi-line text area.
    *   *Option*: Add `"required": true` to mark the field as mandatory.

*   **Variant**: `timer` (Countdown or stopwatch)
    ```json
    {
      "id": "b8",
      "type": "digital",
      "variant": "timer",
      "content": "Time to complete task:",
      "options": {
        "durationSeconds": 60
      }
    }
    ```
    *   *Note*: The timer counts down from `durationSeconds`.

*   **Variant**: `dropdown` (Select list)
    ```json
    {
      "id": "b9",
      "type": "digital",
      "variant": "dropdown",
      "content": "Select Participant:",
      "options": {
        "items": ["User A", "User B"],
        "required": true,
        "allowCustomInput": true
      }
    }
    ```
    *   *Option*: `allowCustomInput: true` enables a free-text input field alongside the list.

---

## 3. Full Example

You can save this as `example_protocol.json` and upload it to the Runner.

```json
{
  "id": "demo-001",
  "title": "Example Assessment",
  "phases": [
    {
      "id": "p1",
      "title": "Introduction",
      "activities": [
        {
          "id": "a1",
          "title": "Welcome",
          "blocks": [
            {
              "id": "b1",
              "type": "verbal",
              "variant": "script",
              "content": "Hello, thank you for joining us."
            },
            {
              "id": "b2",
              "type": "digital",
              "variant": "checkbox",
              "content": "NDA Signed"
            }
          ]
        }
      ]
    }
  ]
}
```
