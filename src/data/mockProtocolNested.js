export const mockProtocolNested = {
    "id": "proto-smartcook-001",
    "title": "SmartCooker Pro & App Usability Study",
    "estDuration": 60,
    "phases": [
        {
            "id": "ph-setup",
            "title": "Phase 1: Pre-Session Setup",
            "estDuration": 5,
            "activities": [
                {
                    "id": "act-room-prep",
                    "title": "Room & Equipment Configuration",
                    "blocks": [
                        {
                            "id": "blk-setup-1",
                            "type": "inform",
                            "variant": "alert",
                            "content": "Safety Check: Ensure the SmartCooker is unplugged and cool before handling."
                        },
                        {
                            "id": "blk-setup-2",
                            "type": "procedural",
                            "variant": "action",
                            "content": "Position the overhead camera to capture the SmartCooker screen."
                        },
                        {
                            "id": "blk-setup-3",
                            "type": "procedural",
                            "variant": "action",
                            "content": "Place the test smartphone (iPhone 14) on the desk with the 'ChefConnect' app installed but NOT logged in."
                        },
                        {
                            "id": "blk-setup-4",
                            "type": "digital",
                            "variant": "checkbox",
                            "content": "Ingredients for 'Vegetable Risotto' are prepped and in bowls."
                        }
                    ]
                },
                {
                    "id": "act-admin",
                    "title": "Administrative Setup",
                    "blocks": [
                        {
                            "id": "blk-admin-1",
                            "type": "digital",
                            "variant": "dropdown",
                            "content": "Select Participant:",
                            "options": {
                                "placeholder": "Choose a participant...",
                                "items": ["P-001 (Alice)", "P-002 (Bob)", "P-003 (Charlie)", "P-004 (David)"],
                                "required": true
                            }
                        },
                        {
                            "id": "blk-admin-2",
                            "type": "digital",
                            "variant": "checkbox",
                            "content": "Consent Form Signed",
                            "options": {
                                "required": true
                            }
                        },
                        {
                            "id": "blk-admin-3",
                            "type": "digital",
                            "variant": "checkbox",
                            "content": "NDA Signed",
                            "options": {
                                "required": true
                            }
                        }
                    ]
                }
            ]
        },
        {
            "id": "ph-intro",
            "title": "Phase 2: Introduction & Onboarding",
            "estDuration": 10,
            "activities": [
                {
                    "id": "act-welcome",
                    "title": "Welcome Script",
                    "blocks": [
                        {
                            "id": "blk-intro-1",
                            "type": "verbal",
                            "variant": "script",
                            "content": "Hi! Thank you for joining us today. My name is [Name], and I'm going to walk you through today's session."
                        },
                        {
                            "id": "blk-intro-2",
                            "type": "verbal",
                            "variant": "script",
                            "content": "We are testing a new Smart Cooker and its companion app. We are testing the product, not you, so there are no wrong answers. Please think aloud as much as possible."
                        },
                        {
                            "id": "blk-intro-3",
                            "type": "inform",
                            "variant": "note",
                            "content": "Start recording now. Verify audio levels."
                        },
                        {
                            "id": "blk-intro-4",
                            "type": "digital",
                            "variant": "checkbox",
                            "content": "Recording Started"
                        }
                    ]
                }
            ]
        },
        {
            "id": "ph-tasks",
            "title": "Phase 3: Core Tasks",
            "estDuration": 30,
            "activities": [
                {
                    "id": "act-task-1",
                    "title": "Task 1: Pairing & Familiarization",
                    "blocks": [
                        {
                            "id": "blk-t1-1",
                            "type": "verbal",
                            "variant": "script",
                            "content": "For your first task, I'd like you to plug in the cooker and pair it with the app on this phone."
                        },
                        {
                            "id": "blk-t1-2",
                            "type": "digital",
                            "variant": "timer",
                            "content": "Time to Pair (Max 5 mins):",
                            "options": {
                                "durationSeconds": 300
                            }
                        },
                        {
                            "id": "blk-t1-3",
                            "type": "digital",
                            "variant": "input",
                            "content": "Observations during pairing (Pain points):",
                            "options": {
                                "lines": 3,
                                "placeholder": "Note any confusion with Bluetooth/WiFi..."
                            }
                        },
                        {
                            "id": "blk-t1-4",
                            "type": "digital",
                            "variant": "checkbox",
                            "content": "Participant successfully paired the device."
                        }
                    ]
                },
                {
                    "id": "act-task-2",
                    "title": "Task 2: Device Settings",
                    "blocks": [
                        {
                            "id": "blk-t2-1",
                            "type": "verbal",
                            "variant": "script",
                            "content": "Now, please change the temperature units from Fahrenheit to Celsius using the touch screen on the cooker itself."
                        },
                        {
                            "id": "blk-t2-2",
                            "type": "procedural",
                            "variant": "action",
                            "content": "Observe if they look for 'Settings' or 'Profile' first."
                        },
                        {
                            "id": "blk-t2-3",
                            "type": "digital",
                            "variant": "input",
                            "content": "Task Difficulty Rating (1-5, observed):",
                            "options": {
                                "placeholder": "1 = Easy, 5 = Impossible"
                            }
                        }
                    ]
                },
                {
                    "id": "act-task-3",
                    "title": "Task 3: Guided Cooking",
                    "blocks": [
                        {
                            "id": "blk-t3-1",
                            "type": "inform",
                            "variant": "alert",
                            "content": "CAUTION: Heating elements will be active. Monitor participant safety."
                        },
                        {
                            "id": "blk-t3-2",
                            "type": "verbal",
                            "variant": "script",
                            "content": "Please find the 'Vegetable Risotto' recipe in the app and follow the first 3 steps to sauté the onions."
                        },
                        {
                            "id": "blk-t3-3",
                            "type": "verbal",
                            "variant": "bullets",
                            "content": "Watch for the following behaviors:",
                            "options": {
                                "bullets": [
                                    "Do they read the whole recipe first?",
                                    "Do they use the 'Send to Cooker' button?",
                                    "Do they understand the pre-heating notification?"
                                ]
                            }
                        },
                        {
                            "id": "blk-t3-4",
                            "type": "digital",
                            "variant": "timer",
                            "content": "Time spent navigating to start:",
                            "options": {
                                "durationSeconds": 120
                            }
                        },
                        {
                            "id": "blk-t3-5",
                            "type": "digital",
                            "variant": "input",
                            "content": "Comments on 'Pre-Heat' feedback:",
                            "options": {
                                "lines": 2
                            }
                        }
                    ]
                }
            ]
        },
        {
            "id": "ph-debrief",
            "title": "Phase 4: Debrief & Interview",
            "estDuration": 10,
            "activities": [
                {
                    "id": "act-interview",
                    "title": "Post-Task Questions",
                    "blocks": [
                        {
                            "id": "blk-int-1",
                            "type": "verbal",
                            "variant": "script",
                            "content": "That concludes the tasks. I have a few questions about your experience."
                        },
                        {
                            "id": "blk-int-2",
                            "type": "verbal",
                            "variant": "script",
                            "content": "On a scale of 1 to 10, how confident did you feel using the app to control the heat?"
                        },
                        {
                            "id": "blk-int-3",
                            "type": "digital",
                            "variant": "input",
                            "content": "Confidence Score (1-10):",
                            "options": {
                                "placeholder": "#"
                            }
                        },
                        {
                            "id": "blk-int-4",
                            "type": "verbal",
                            "variant": "script",
                            "content": "What was the most confusing part of the pairing process?"
                        },
                        {
                            "id": "blk-int-5",
                            "type": "digital",
                            "variant": "input",
                            "content": "Response:",
                            "options": {
                                "lines": 4
                            }
                        }
                    ]
                },
                {
                    "id": "act-incentive",
                    "title": "Wrap Up",
                    "blocks": [
                        {
                            "id": "blk-wrap-1",
                            "type": "procedural",
                            "variant": "action",
                            "content": "Hand participant the incentive (Gift Card)."
                        },
                        {
                            "id": "blk-wrap-2",
                            "type": "digital",
                            "variant": "checkbox",
                            "content": "Incentive Receipt Signed"
                        },
                        {
                            "id": "blk-wrap-3",
                            "type": "verbal",
                            "variant": "script",
                            "content": "Thank you again for your time. Have a great day!"
                        }
                    ]
                }
            ]
        },
        {
            "id": "ph-reset",
            "title": "Phase 5: Post-Session Reset",
            "estDuration": 5,
            "activities": [
                {
                    "id": "act-cleanup",
                    "title": "Sanitization & Data",
                    "blocks": [
                        {
                            "id": "blk-reset-1",
                            "type": "procedural",
                            "variant": "action",
                            "content": "Stop recording and save video file."
                        },
                        {
                            "id": "blk-reset-2",
                            "type": "procedural",
                            "variant": "action",
                            "content": "Wipe down the SmartCooker screen and handle with disinfectant."
                        },
                        {
                            "id": "blk-reset-3",
                            "type": "procedural",
                            "variant": "action",
                            "content": "Factory reset the SmartCooker (Settings > System > Factory Reset)."
                        },
                        {
                            "id": "blk-reset-4",
                            "type": "inform",
                            "variant": "note",
                            "content": "Ensure the app is uninstalled/data cleared from the test phone for the next user."
                        }
                    ]
                }
            ]
        }
    ]
};