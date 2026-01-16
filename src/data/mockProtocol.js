export const mockProtocol = [
  {
    id: "block_001",
    type: "inform",
    variant: "note",
    content: "Prepare the testing environment. Ensure the coffee machine is plugged in and water tank is full.",
    options: {
      icon: "setup"
    }
  },
  {
    id: "block_002",
    type: "inform",
    variant: "alert",
    content: "Start the session recording (Screen + Audio) before proceeding.",
    options: {
      priority: "high"
    }
  },
  {
    id: "block_003",
    type: "verbal",
    variant: "script",
    content: "Hello and thank you for joining us today. We are testing a new coffee machine prototype. I want to make it clear that we are testing the machine, not you. You can't make any mistakes."
  },
  {
    id: "block_004",
    type: "digital",
    variant: "checkbox",
    content: "Participant has signed the NDA and Consent Form",
    options: {
      required: true
    }
  },
  {
    id: "block_005",
    type: "verbal",
    variant: "bullets",
    content: "Key points to mention:",
    options: {
      bullets: [
        "Please think aloud as you work.",
        "I cannot help you with the tasks unless you are completely stuck.",
        "The session will last about 20 minutes."
      ]
    }
  },
  {
    id: "block_006",
    type: "procedural",
    variant: "action",
    content: "Direct the participant to the coffee machine on the table.",
  },
  {
    id: "block_007",
    type: "verbal",
    variant: "script",
    content: "Your first task is simple: Please turn on the machine and wait for it to be ready to brew."
  },
  {
    id: "block_008",
    type: "digital",
    variant: "timer",
    content: "Time to 'Ready State'",
    options: {
      durationSeconds: 60,
      autostart: false
    }
  },
  {
    id: "block_009",
    type: "procedural",
    variant: "action",
    content: "Observe: Did the user find the power button immediately?",
  },
  {
    id: "block_010",
    type: "digital",
    variant: "input",
    content: "Notes on Power Button discovery (hesitation, wrong button, etc.)",
    options: {
      placeholder: "Enter observations..."
    }
  },
  {
    id: "block_011",
    type: "verbal",
    variant: "script",
    content: "Now, please brew a single cup of Espresso using the pod provided."
  },
  {
    id: "block_012",
    type: "digital",
    variant: "input",
    content: "Record any errors made during pod insertion",
    options: {
      lines: 3
    }
  }
];
