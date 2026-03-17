"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronUp, ChevronDown, Copy, Download } from "lucide-react";
import MonacoEditor from "@monaco-editor/react";
import { useAppContext } from "@/lib/AppContext";

export function CodePanel() {
  const { state, dispatch } = useAppContext();
  const st = state.codeRevealState; // 0,1,2,3

  if (st === 0) return (
      <button 
        onClick={() => dispatch({ type: "SET_CODE_REVEAL", state: 1 })}
        className="fixed bottom-6 left-6 z-40 bg-white/10 hover:bg-white/20 text-white w-12 h-12 rounded-full flex items-center justify-center font-bold font-mono transition-transform hover:scale-110 border border-white/20 shadow-lg backdrop-blur-md"
      >
        {'</>'}
      </button>
  );

  const heights = { 1: "30vh", 2: "60vh", 3: "60vh" };
  const editable = st === 3;

  return (
    <motion.div 
      initial={{ y: "100%" }}
      animate={{ y: 0 }}
      exit={{ y: "100%" }}
      transition={{ type: "spring", damping: 25, stiffness: 200 }}
      className="fixed bottom-0 left-0 right-0 max-w-4xl mx-auto bg-black border-t border-x border-white/20 rounded-t-3xl shadow-2xl z-40 flex flex-col overflow-hidden"
      style={{ height: heights[st as keyof typeof heights] }}
    >
      <div className="flex bg-white/5 items-center justify-between p-3 border-b border-white/10 shrink-0">
        <div className="flex items-center gap-4 text-white/70">
            <button onClick={() => dispatch({ type: "SET_CODE_REVEAL", state: 0 })} className="p-1 hover:bg-white/10 rounded"><ChevronDown size={20}/></button>
            <span className="font-bold text-sm tracking-wider font-[Nunito]">
                {st === 1 ? "GENERATED CODE (SNIPPET)" : st === 2 ? "FULL SKETCH" : "EDIT CODE"}
            </span>
        </div>
        <div className="flex items-center gap-2">
            {st === 1 && <button onClick={() => dispatch({ type: "SET_CODE_REVEAL", state: 2 })} className="text-xs font-bold text-emerald-400 hover:text-emerald-300 mr-4">See full sketch →</button>}
            {st === 2 && <button onClick={() => dispatch({ type: "SET_CODE_REVEAL", state: 3 })} className="px-3 py-1 bg-white/10 hover:bg-white/20 rounded text-xs text-white">Edit Mode</button>}
            <button className="p-1.5 text-white/50 hover:text-white" title="Copy"><Copy size={16}/></button>
            <button className="p-1.5 text-white/50 hover:text-white" title="Download .ino"><Download size={16}/></button>
            {st < 2 && <button onClick={() => dispatch({ type: "SET_CODE_REVEAL", state: st + 1 as any })} className="p-1 hover:bg-white/10 rounded ml-2"><ChevronUp size={20}/></button>}
        </div>
      </div>
      
      <div className="flex-1 min-h-0 bg-[#1e1e1e]">
        <MonacoEditor
          height="100%"
          language="cpp"
          theme="vs-dark"
          value={state.generatedCode}
          options={{
            readOnly: !editable,
            minimap: { enabled: false },
            fontSize: 14,
            fontFamily: "var(--font-jetbrains-mono)",
            scrollBeyondLastLine: false,
            padding: { top: 16 }
          }}
        />
      </div>
    </motion.div>
  );
}
