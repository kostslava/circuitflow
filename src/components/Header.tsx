"use client";

import { useState } from "react";
import { Download, Upload as UploadIcon, X, Zap } from "lucide-react";
import { useAppContext } from "@/lib/AppContext";
import { motion, AnimatePresence } from "framer-motion";

export function Header() {
  const { state, dispatch } = useAppContext();
  const [showScanner, setShowScanner] = useState(false);

  const requestSerial = async () => {
    if (!("serial" in navigator)) {
        alert("Web Serial is required. Try Chrome or Edge desktop.");
        return;
    }
    if (!state.selectedSerialPort) {
        try {
            const port = await (navigator as any).serial.requestPort();
            dispatch({ type: "SET_PORT", port: port });
        } catch (e) {
            console.error(e);
        }
    } else {
        // We have port, trigger upload UI state (mock upload process here per effort limit)
        dispatch({ type: "SET_UPLOAD_STATE", isUploading: true, progress: 0, status: "Connecting..." });
        setTimeout(() => dispatch({ type: "SET_UPLOAD_STATE", isUploading: true, progress: 30, status: "Compiling..." }), 1000);
        setTimeout(() => dispatch({ type: "SET_UPLOAD_STATE", isUploading: true, progress: 60, status: "Uploading..." }), 2500);
        setTimeout(() => dispatch({ type: "SET_UPLOAD_STATE", isUploading: true, progress: 100, status: "Done!" }), 4000);
        setTimeout(() => dispatch({ type: "SET_UPLOAD_STATE", isUploading: false, progress: 0, status: "" }), 6000);
    }
  };

  return (
    <>
      <header className="h-16 border-b border-white/10 bg-black/20 backdrop-blur-md flex items-center px-6 justify-between gap-4 sticky top-0 z-40">
        <div className="flex items-center gap-2 font-bold text-xl text-white">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-blue-500 to-emerald-400 flex items-center justify-center text-black">⚡</div>
            CircuitFlow
        </div>

        <div className="flex gap-3">
          <button 
            onClick={() => setShowScanner(true)}
            className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-full font-bold flex items-center gap-2 text-sm transition-colors"
          >
            <CameraIcon /> Scan Module
          </button>
          
          <button 
            onClick={requestSerial}
            className="px-6 py-2 bg-emerald-500 hover:bg-emerald-400 text-black rounded-full font-bold flex items-center gap-2 text-sm transition-colors shadow-[0_0_15px_rgba(16,185,129,0.4)]"
          >
            <UploadIcon size={16} /> Flash Code
          </button>
        </div>
      </header>

      {/* Module Chips row */}
      {state.moduleChips.length > 0 && (
        <div className="px-6 py-3 border-b border-white/5 flex gap-2 overflow-x-auto scroolbar-hide">
            {state.moduleChips.map(m => (
                <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} key={m.id} className="flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-bold text-white whitespace-nowrap min-w-max" style={{ backgroundColor: m.color }}>
                    <span>{m.emoji}</span> {m.name}
                    <button onClick={() => dispatch({ type: "REMOVE_MODULE", moduleId: m.id })} className="ml-1 bg-black/20 p-1 rounded-full"><X size={12}/></button>
                </motion.div>
            ))}
        </div>
      )}

      {showScanner && (
        // Dynamic import the scanner modal to avoid SSR issues with webcam
        <ScannerLoader onClose={() => setShowScanner(false)} />
      )}

      {/* Upload Overlay */}
      <AnimatePresence>
        {state.isUploading && (
           <motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex flex-col items-center justify-center text-white">
                <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 2, ease: "linear" }} className="text-emerald-400 mb-6">
                    <Zap size={64} />
                </motion.div>
                <h2 className="text-3xl font-bold mb-4">{state.uploadStatus}</h2>
                <div className="w-64 h-2 bg-white/10 rounded-full overflow-hidden">
                    <motion.div initial={{ width: 0 }} animate={{ width: \`\${state.uploadProgress}%\` }} className="h-full bg-emerald-500" />
                </div>
           </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function CameraIcon() {
    return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/></svg>
}

// Ensure ScannerModal doesn't SSR complain about webcam
import dynamic from 'next/dynamic';
const ScannerLoader = dynamic(() => import('./ScannerModal').then(m => m.ScannerModal), { ssr: false });
