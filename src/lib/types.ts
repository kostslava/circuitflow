export type CardCategory = {
  id: string;
  name: string;
  emoji: string;
  color: string;
};

export type CardType = "stack" | "reporter" | "boolean";

export type CardInput = {
  id: string;
  label: string;
  type: "text" | "number" | "dropdown";
  defaultValue: any;
  options?: string[];
};

export type CardDefinition = {
  id: string;
  categoryId: string;
  label: string;
  description: string;
  emoji: string;
  type: CardType;
  inputs: CardInput[];
  toCode: (values: Record<string, any>, childrenCode: string) => string;
  isContainer?: boolean;
  undeletable?: boolean;
};

export type CardInstance = {
  instanceId: string;
  definitionId: string;
  values: Record<string, any>;
  children?: CardInstance[]; // For container cards
};

export type ModuleChip = {
  id: string;
  name: string;
  emoji: string;
  color: string;
  definitions: CardDefinition[];
  includes?: string[];
  globals?: string[];
  setupCode?: string[];
};

export type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

export type AppState = {
  bootCards: CardInstance[];
  runningCards: CardInstance[];
  moduleChips: ModuleChip[];
  generatedCode: string;
  codeRevealState: number; // 0, 1, 2, 3
  codeRevealTargetCardId: string | null;
  selectedSerialPort: any;
  chatHistory: ChatMessage[];
  companionAssistantId: string | null;
  companionThreadId: string | null;
  scannerAssistantId: string | null;
  scannerThreadId: string | null;
  isUploading: boolean;
  uploadProgress: number;
  uploadStatus: string;
  onboardingStep: number;
  hasLaunched: boolean;
};

export type AppAction =
  | { type: "ADD_CARD"; column: "boot" | "running"; card: CardInstance; index?: number }
  | { type: "REMOVE_CARD"; column: "boot" | "running"; instanceId: string }
  | { type: "REORDER_CARD"; column: "boot" | "running"; startIndex: number; endIndex: number }
  | { type: "UPDATE_CARD_INPUT"; instanceId: string; inputId: string; value: any }
  | { type: "ADD_MODULE"; module: ModuleChip }
  | { type: "REMOVE_MODULE"; moduleId: string }
  | { type: "SET_CODE_REVEAL"; state: number }
  | { type: "SET_GENERATED_CODE"; code: string }
  | { type: "SET_PORT"; port: any }
  | { type: "ADD_CHAT_MESSAGE"; message: ChatMessage }
  | { type: "SET_UPLOAD_STATE"; isUploading: boolean; status: string; progress: number }
  | { type: "SET_COMPANION_IDS"; assistantId: string; threadId: string }
  | { type: "SET_SCANNER_IDS"; assistantId: string; threadId: string }
  | { type: "COMPLETE_ONBOARDING" }
  | { type: "SET_LAUNCHED" };
