import { CardCategory, CardDefinition } from "./types";

export const CATEGORIES: CardCategory[] = [
  { id: "control", name: "Control", emoji: "⚡", color: "var(--color-control)" },
  { id: "digital", name: "Digital I/O", emoji: "🔌", color: "var(--color-digital)" },
  { id: "analog", name: "Analog", emoji: "🌊", color: "var(--color-analog)" },
  { id: "serial", name: "Serial", emoji: "💻", color: "var(--color-serial)" },
  { id: "math", name: "Math & Vars", emoji: "∑", color: "var(--color-math)" },
];

export const BUILT_IN_CARDS: CardDefinition[] = [
  // Control
  {
    id: "wait_ms",
    categoryId: "control",
    label: "Wait milliseconds",
    description: "Pause the program for an amount of time",
    emoji: "⏱️",
    type: "stack",
    inputs: [{ id: "time", label: "ms", type: "number", defaultValue: 500 }],
    toCode: (v) => `delay(${v.time});`, 
  },
  {
    id: "forever_hat",
    categoryId: "control",
    label: "Running",
    description: "Loops forever",
    emoji: "∞",
    type: "stack",
    isContainer: true,
    undeletable: true,
    inputs: [],
    toCode: (v, children) => children, // Just placeholder, loop code handled by global generation
  },
  
  // Digital I/O
  {
    id: "digital_write",
    categoryId: "digital",
    label: "Set pin",
    description: "Turn a pin on or off",
    emoji: "💡",
    type: "stack",
    inputs: [
      { id: "pin", label: "Pin", type: "number", defaultValue: 2 },
      { id: "value", label: "Value", type: "dropdown", defaultValue: "HIGH", options: ["HIGH", "LOW"] }
    ],
    toCode: (v) => `digitalWrite(${v.pin}, ${v.value});`
  },
  {
    id: "pin_mode",
    categoryId: "digital",
    label: "Set pin mode",
    description: "Set pin behavior",
    emoji: "⚡",
    type: "stack",
    inputs: [
      { id: "pin", label: "Pin", type: "number", defaultValue: 2 },
      { id: "mode", label: "Mode", type: "dropdown", defaultValue: "OUTPUT", options: ["OUTPUT", "INPUT", "INPUT_PULLUP"] }
    ],
    toCode: (v) => `pinMode(${v.pin}, ${v.mode});`
  },

  // Serial
  {
    id: "serial_begin",
    categoryId: "serial",
    label: "Start Serial",
    description: "Begin serial communication",
    emoji: "💻",
    type: "stack",
    inputs: [{ id: "baud", label: "Baud", type: "number", defaultValue: 9600 }],
    toCode: (v) => `Serial.begin(${v.baud});`
  },
  {
    id: "serial_print_text",
    categoryId: "serial",
    label: "Print Text",
    description: "Prints text to the serial monitor",
    emoji: "📝",
    type: "stack",
    inputs: [{ id: "text", label: "Text", type: "text", defaultValue: "Hello" }],
    toCode: (v) => `Serial.println("${v.text}");`
  }
];
