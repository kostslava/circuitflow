"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Bot, X, Sparkles } from "lucide-react";
import { useAppContext } from "@/lib/AppContext";
import ReactMarkdown from 'react-markdown';

export function ChatPanel() {
  const { state, dispatch } = useAppContext();
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const scroller = useRef<HTMLDivElement>(null);

  // Auto-prompt logic (20 seconds)
  useEffect(() => {
     let timer: ReturnType<typeof setTimeout>;
     const reset = () => {
         clearTimeout(timer);
         if (!isOpen && state.chatHistory.length === 0 && (state.bootCards.length + state.runningCards.length) < 3) {
             timer = setTimeout(() => {
                 setIsOpen(true);
                 dispatch({ type: "ADD_CHAT_MESSAGE", message: { role: "assistant", content: "Want me to help you get started?" } });
             }, 20000);
         }
     };
     window.addEventListener('mousemove', reset);
     window.addEventListener('keydown', reset);
     reset();
     return () => { window.removeEventListener('mousemove', reset); window.removeEventListener('keydown', reset); clearTimeout(timer); };
  }, [state.bootCards.length, state.runningCards.length, state.chatHistory.length, isOpen, dispatch]);

  useEffect(() => {
      if (scroller.current) scroller.current.scrollTop = scroller.current.scrollHeight;
  }, [state.chatHistory]);

  const send = async () => {
      if (!input.trim() || loading) return;
      
      const userMsg = input;
      setInput("");
      dispatch({ type: "ADD_CHAT_MESSAGE", message: { role: "user", content: userMsg } });
      setLoading(true);

      try {
          const res = await fetch("/api/chat", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                  message: userMsg,
                  current_code: state.generatedCode,
                  assistant_id: state.companionAssistantId,
                  thread_id: state.companionThreadId
              })
          });
          if (!res.ok) throw new Error("Chat failed");
          const data = await res.json();
          
          dispatch({ type: "SET_COMPANION_IDS", assistantId: data.assistant_id, threadId: data.thread_id });
          localStorage.setItem("cf_companion_assistant", data.assistant_id);
          localStorage.setItem("cf_companion_thread", data.thread_id);

          dispatch({ type: "ADD_CHAT_MESSAGE", message: { role: "assistant", content: data.content } });
      } catch (err: any) {
          dispatch({ type: "ADD_CHAT_MESSAGE", message: { role: "assistant", content: "Oops, my circuits are tangled! (Connection error)" } });
      } finally {
          setLoading(false);
      }
  };

  return (
      <>
        {/* Floating Button */}
        {!isOpen && (
            <motion.button
                onClick={() => setIsOpen(true)}
                className="fixed bottom-6 right-6 z-40 bg-indigo-600 hover:bg-indigo-500 w-16 h-16 rounded-full flex items-center justify-center shadow-[0_0_20px_rgba(79,70,229,0.5)] transition-all hover:scale-105"
            >
                <div className="relative">
                   <span className="text-3xl animate-pulse">🤖</span>
                   <div className="absolute -top-1 -right-1 w-3 h-3 bg-emerald-400 rounded-full border-2 border-indigo-600 animate-ping"/>
                </div>
            </motion.button>
        )}

        {/* Chat Panel */}
        <AnimatePresence>
            {isOpen && (
                <motion.div
                    initial={{ x: "100%" }}
                    animate={{ x: 0 }}
                    exit={{ x: "100%" }}
                    transition={{ type: "spring", damping: 25, stiffness: 200 }}
                    className="fixed inset-y-0 right-0 w-80 bg-black/40 backdrop-blur-xl border-l border-white/10 z-50 flex flex-col shadow-2xl"
                >
                    <div className="p-4 border-b border-white/10 flex items-center justify-between shrink-0 bg-indigo-600/20">
                        <div className="flex items-center gap-3">
                            <span className="text-2xl">🤖</span>
                            <div>
                                <h3 className="font-bold text-white font-[Nunito]">Sparky</h3>
                                <p className="text-xs text-emerald-400 font-bold flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-emerald-400 block"/>Online</p>
                            </div>
                        </div>
                        <button onClick={() => setIsOpen(false)} className="text-white/50 hover:text-white"><X size={20}/></button>
                    </div>

                    <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4" ref={scroller}>
                        {state.chatHistory.length === 0 && (
                            <div className="text-center text-white/50 mt-10 text-sm">
                                <Sparkles className="mx-auto mb-2 opacity-50" size={32} />
                                <p>Hi! I'm Sparky.</p>
                                <p>I can help you build your circuit, find bugs, or explain how things work!</p>
                            </div>
                        )}
                        {state.chatHistory.map((msg, i) => (
                            <div key={i} className={`flex \${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                <div className={`max-w-[85%] rounded-2xl p-3 text-sm \${msg.role === 'user' ? 'bg-indigo-600 font-medium text-white rounded-tr-sm' : 'bg-white/10 text-white/90 rounded-tl-sm'}`}>
                                    {msg.content === "Want me to help you get started?" ? (
                                        <div>
                                            <p className="mb-3">{msg.content}</p>
                                            <div className="flex gap-2">
                                                <button onClick={() => {
                                                    // Magic starter macro
                                                    const add = (col: "boot"|"running", def: string, values: any, delay: number) => {
                                                        setTimeout(() => dispatch({ type: "ADD_CARD", column: col, card: { instanceId: Math.random().toString(), definitionId: def, values } }), delay);
                                                    };
                                                    add("boot", "serial_begin", { baud: 9600 }, 150);
                                                    add("boot", "pin_mode", { pin: 2, mode: "OUTPUT" }, 300);
                                                    add("running", "digital_write", { pin: 2, value: "HIGH" }, 450);
                                                    add("running", "wait_ms", { time: 500 }, 600);
                                                    add("running", "digital_write", { pin: 2, value: "LOW" }, 750);
                                                    add("running", "wait_ms", { time: 500 }, 900);
                                                    dispatch({ type: "ADD_CHAT_MESSAGE", message: { role: "user", content: "Yes please!" } });
                                                    dispatch({ type: "ADD_CHAT_MESSAGE", message: { role: "assistant", content: "Awesome! I added a simple blinking LED program. The BOOT side sets everything up, and the RUNNING side loops forever!" } });
                                                }} className="bg-white text-black px-4 py-1.5 rounded-full font-bold text-xs hover:bg-gray-200">Yes!</button>
                                            </div>
                                        </div>
                                    ) : msg.content}
                                </div>
                            </div>
                        ))}
                        {loading && (
                            <div className="flex justify-start">
                                <div className="bg-white/10 rounded-2xl rounded-tl-sm p-3 flex gap-1">
                                    <div className="w-2 h-2 bg-white/50 rounded-full animate-bounce"/>
                                    <div className="w-2 h-2 bg-white/50 rounded-full animate-bounce" style={{animationDelay: "0.2s"}}/>
                                    <div className="w-2 h-2 bg-white/50 rounded-full animate-bounce" style={{animationDelay: "0.4s"}}/>
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="p-4 border-t border-white/10 bg-black/20 shrink-0">
                        <div className="relative">
                            <input
                                type="text"
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && send()}
                                placeholder="Ask Sparky..."
                                className="w-full bg-white/10 border border-white/20 rounded-full py-3 px-4 pr-12 text-sm text-white placeholder-white/40 focus:outline-none focus:border-indigo-500 transition-colors"
                            />
                            <button 
                                onClick={send}
                                disabled={!input.trim() || loading}
                                className="absolute right-2 top-2 bottom-2 w-8 bg-indigo-500 text-white rounded-full flex items-center justify-center disabled:opacity-50 hover:bg-indigo-400"
                            >
                                <Send size={14} className="ml-0.5" />
                            </button>
                        </div>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
      </>
  );
}
