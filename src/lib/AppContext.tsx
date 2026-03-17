"use client";

import React, { createContext, useReducer, useEffect, ReactNode, useContext } from "react";
import { AppState, AppAction, CardInstance, ModuleChip } from "./types";
import { BUILT_IN_CARDS } from "./cards";

const initialState: AppState = {
  bootCards: [],
  runningCards: [],
  moduleChips: [],
  generatedCode: "",
  codeRevealState: 0,
  codeRevealTargetCardId: null,
  selectedSerialPort: null,
  chatHistory: [],
  companionAssistantId: null,
  companionThreadId: null,
  scannerAssistantId: null,
  scannerThreadId: null,
  isUploading: false,
  uploadProgress: 0,
  uploadStatus: "",
  onboardingStep: 0,
  hasLaunched: false,
};

function reducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case "SET_LAUNCHED":
      return { ...state, hasLaunched: true };
    case "ADD_CARD":
      const newList = [...state[`${action.column}Cards`]];
      if (typeof action.index === 'number') {
        newList.splice(action.index, 0, action.card);
      } else {
        newList.push(action.card);
      }
      return { ...state, [`${action.column}Cards`]: newList };
    case "REMOVE_CARD":
      return {
        ...state,
        [`${action.column}Cards`]: state[`${action.column}Cards`].filter((c) => c.instanceId !== action.instanceId),
      };
    case "REORDER_CARD":
      const reordered = Array.from(state[`${action.column}Cards`]);
      const [moved] = reordered.splice(action.startIndex, 1);
      reordered.splice(action.endIndex, 0, moved);
      return { ...state, [`${action.column}Cards`]: reordered };
    case "UPDATE_CARD_INPUT":
      const updateList = (list: CardInstance[]) =>
        list.map((c) =>
          c.instanceId === action.instanceId
            ? { ...c, values: { ...c.values, [action.inputId]: action.value } }
            : c
        );
      return {
        ...state,
        bootCards: updateList(state.bootCards),
        runningCards: updateList(state.runningCards),
      };
    case "ADD_MODULE":
      return { ...state, moduleChips: [...state.moduleChips, action.module] };
    case "REMOVE_MODULE":
      return { ...state, moduleChips: state.moduleChips.filter((m) => m.id !== action.moduleId) };
    case "SET_CODE_REVEAL":
      return { ...state, codeRevealState: action.state };
    case "SET_GENERATED_CODE":
      return { ...state, generatedCode: action.code };
    case "SET_PORT":
      return { ...state, selectedSerialPort: action.port };
    case "SET_UPLOAD_STATE":
      return { ...state, isUploading: action.isUploading, uploadStatus: action.status, uploadProgress: action.progress };
    case "ADD_CHAT_MESSAGE":
      return { ...state, chatHistory: [...state.chatHistory, action.message] };
    case "SET_COMPANION_IDS":
      return { ...state, companionAssistantId: action.assistantId, companionThreadId: action.threadId };
    case "SET_SCANNER_IDS":
      return { ...state, scannerAssistantId: action.assistantId, scannerThreadId: action.threadId };
    default:
      return state;
  }
}

export const AppContext = createContext<{
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
  getDef: (id: string) => any;
}>({
  state: initialState,
  dispatch: () => null,
  getDef: () => null,
});

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  useEffect(() => {
    // Initial Load
    if (typeof window !== "undefined") {
      const launched = localStorage.getItem("circuitflow_launched") === "true";
      if (launched) dispatch({ type: "SET_LAUNCHED" });
      dispatch({ type: "SET_COMPANION_IDS", assistantId: localStorage.getItem("cf_companion_assistant") || "", threadId: localStorage.getItem("cf_companion_thread") || "" });
      dispatch({ type: "SET_SCANNER_IDS", assistantId: localStorage.getItem("cf_scanner_assistant") || "", threadId: localStorage.getItem("cf_scanner_thread") || "" });
    }
  }, []);

  const getDef = (defId: string) => {
    return [...BUILT_IN_CARDS, ...state.moduleChips.flatMap(m => m.definitions)].find((d) => d.id === defId);
  };

  useEffect(() => {
    // Code generation
    let includes = new Set<string>();
    let globals = new Set<string>();
    let bootCode = "";
    let runCode = "";

    const processCard = (c: CardInstance) => {
      const def = getDef(c.definitionId);
      if (!def) return "";
      
      state.moduleChips.forEach(m => {
        if (m.definitions.some(d => d.id === def.id)) {
          m.includes?.forEach(inc => includes.add(inc));
          m.globals?.forEach(g => globals.add(g));
        }
      });
      return def.toCode(c.values, "") + "\\n";
    };

    state.bootCards.forEach((c) => { bootCode += "  " + processCard(c); });
    state.runningCards.forEach((c) => { runCode += "  " + processCard(c); });

    const fullCode = \`\${Array.from(includes).join("\\n")}
\${Array.from(globals).join("\\n")}

void setup() {
\${bootCode}}

void loop() {
\${runCode}}
\`;
    dispatch({ type: "SET_GENERATED_CODE", code: fullCode });
  }, [state.bootCards, state.runningCards, state.moduleChips]);

  return <AppContext.Provider value={{ state, dispatch, getDef }}>{children}</AppContext.Provider>;
}

export const useAppContext = () => useContext(AppContext);
