"use client";

import React, { useState } from "react";
import Webcam from "react-webcam";
import { X, Upload, Camera, Loader2 } from "lucide-react";
import { useAppContext } from "@/lib/AppContext";
import confetti from "canvas-confetti";
import { motion, AnimatePresence } from "framer-motion";

export function ScannerModal({ onClose }: { onClose: () => void }) {
  const { state, dispatch } = useAppContext();
  const webcamRef = React.useRef<Webcam>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const processImage = async (base64: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/vision", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageBase64: base64.split(",")[1], // Remove data URL prefix
          assistant_id: state.scannerAssistantId,
          thread_id: state.scannerThreadId,
        }),
      });

      if (!res.ok) throw new Error("Failed to scan hardware");
      const data = await res.json();
      
      dispatch({ type: "SET_SCANNER_IDS", assistantId: data.assistant_id, threadId: data.thread_id });
      localStorage.setItem("cf_scanner_assistant", data.assistant_id);
      localStorage.setItem("cf_scanner_thread", data.thread_id);

      const parsed = data.content;
      if (parsed.identified) {
        dispatch({
          type: "ADD_MODULE",
          module: {
            id: `mod_${Date.now()}`,
            name: parsed.name,
            color: parsed.color,
            emoji: parsed.emoji,
            definitions: parsed.cards?.map((c: any) => ({ ...c, id: `def_${Date.now()}_${Math.random()}`, categoryId: `mod_${Date.now()}` })) || [],
            includes: parsed.includes,
            globals: parsed.globals,
            setupCode: parsed.setupCode
          }
        });

        // Chat tip
        if (parsed.tips) {
            dispatch({ type: "ADD_CHAT_MESSAGE", message: { role: "assistant", content: \`I see you added a \${parsed.name}! \${parsed.tips}\` } });
        }

        confetti({
          particleCount: 150,
          spread: 70,
          origin: { y: 0.2 },
          colors: [parsed.color, '#ffffff']
        });
        
        onClose();
      } else {
        setError("Could not identify module. Try again.");
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const capture = React.useCallback(() => {
    const imageSrc = webcamRef.current?.getScreenshot();
    if (imageSrc) processImage(imageSrc);
  }, [webcamRef]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === "string") processImage(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white/10 w-full max-w-2xl rounded-3xl overflow-hidden relative border border-white/20 shadow-2xl flex flex-col items-center p-6">
        <button onClick={onClose} className="absolute top-4 right-4 text-white/50 hover:text-white bg-black/20 p-2 rounded-full"><X size={24} /></button>
        <h2 className="text-2xl font-bold text-white mb-6">Scan Hardware Module</h2>
        
        <div className="relative w-full max-w-md aspect-video bg-black/50 rounded-2xl overflow-hidden mb-6 flex items-center justify-center">
            {loading ? (
                <div className="flex flex-col items-center text-white/70">
                    <Loader2 className="animate-spin mb-4" size={48} />
                    <p>Analyzing magic...</p>
                </div>
            ) : (
                <>
                    <Webcam
                        audio={false}
                        ref={webcamRef}
                        screenshotFormat="image/jpeg"
                        videoConstraints={{ facingMode: "environment" }}
                        className="w-full h-full object-cover"
                    />
                    {/* Viewfinder overlay */}
                    <div className="absolute inset-0 pointer-events-none p-8 flex items-center justify-center">
                        <div className="w-48 h-48 border-4 border-white/40 rounded-3xl" style={{ boxShadow: '0 0 0 9999px rgba(0,0,0,0.4)' }}></div>
                    </div>
                </>
            )}
        </div>

        {error && <div className="text-red-400 mb-4 bg-red-400/10 px-4 py-2 rounded-xl">{error}</div>}

        <div className="flex gap-4 w-full max-w-md">
            <button onClick={capture} disabled={loading} className="flex-1 bg-white hover:bg-gray-200 text-black py-4 rounded-2xl font-bold flex items-center justify-center gap-2 transition-colors disabled:opacity-50">
                <Camera size={20} /> Capture
            </button>
            <label className="flex-1 bg-white/10 hover:bg-white/20 border border-white/20 text-white cursor-pointer py-4 rounded-2xl font-bold flex items-center justify-center gap-2 transition-colors">
                <Upload size={20} /> Upload Photo
                <input type="file" accept="image/*" className="hidden" onChange={handleFileUpload} />
            </label>
        </div>
      </div>
    </div>
  );
}
