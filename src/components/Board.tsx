"use client";

import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";
import { Plus } from "lucide-react";
import { useAppContext } from "@/lib/AppContext";
import { motion } from "framer-motion";
import { CardInstance } from "@/lib/types";

export function Board() {
  const { state, dispatch, getDef } = useAppContext();

  const onDragEnd = (result: any) => {
    const { source, destination } = result;
    if (!destination) return;

    if (source.droppableId === destination.droppableId) {
      dispatch({
        type: "REORDER_CARD",
        column: source.droppableId as "boot" | "running",
        startIndex: source.index,
        endIndex: destination.index
      });
    } else {
      // Moving across columns
      const srcList = state[`${source.droppableId}Cards` as keyof typeof state] as CardInstance[];
      const card = srcList[source.index];
      
      dispatch({ type: "REMOVE_CARD", column: source.droppableId as "boot" | "running", instanceId: card.instanceId });
      dispatch({ type: "ADD_CARD", column: destination.droppableId as "boot" | "running", card: card, index: destination.index });
    }
  };

  return (
    <DragDropContext onDragEnd={onDragEnd}>
      <div className="flex h-full gap-8 px-4 py-8 max-w-6xl mx-auto">
        {(["boot", "running"] as const).map((col) => (
          <div key={col} className="flex-1 flex flex-col items-center">
            <h2 className="text-xl font-bold font-[Nunito] text-white/50 bg-white/5 px-6 py-2 rounded-full mb-6 uppercase tracking-widest">{col === 'boot' ? 'Boot (Runs Once)' : 'Running (Loops)'}</h2>
            
            <Droppable droppableId={col}>
              {(provided, snapshot) => (
                <div
                  ref={provided.innerRef}
                  {...provided.droppableProps}
                  className={`flex flex-col gap-4 w-full max-w-[320px] min-h-[50vh] pb-32 \${snapshot.isDraggingOver ? 'bg-white/5 rounded-3xl p-4' : ''} transition-all`}
                >
                  {state[`\${col}Cards`].map((card, index) => {
                    const def = getDef(card.definitionId);
                    if (!def) return null;

                    return (
                      <Draggable key={card.instanceId} draggableId={card.instanceId} index={index} isDragDisabled={def.undeletable}>
                        {(provided, snapshot) => (
                          <motion.div
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                            initial={{ y: 40, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            layout
                            whileHover={!def.undeletable ? { scale: 1.02, y: -2 } : {}}
                            style={{
                              ...provided.draggableProps.style,
                              rotate: snapshot.isDragging ? 2 : 0,
                            }}
                            className={`w-full relative rounded-2xl overflow-hidden \${col === 'running' ? 'running-pulse' : ''}`}
                          >
                            {/* Card Content Fake */}
                            <div className="p-4" style={{ backgroundColor: def.categoryId === 'control' ? '#f59e0b' : def.categoryId === 'digital' ? '#3b82f6' : def.categoryId === 'serial' ? '#10b981' : def.color || '#333', boxShadow: \`0 4px 20px \${def.color}40\` }}>
                              <div className="flex items-center gap-3">
                                {!def.undeletable && (
                                  <div {...provided.dragHandleProps} className="text-white/40 hover:text-white cursor-grab">⋮⋮</div>
                                )}
                                <span className="text-3xl">{def.emoji}</span>
                                <h3 className="font-bold font-[Nunito] text-white grow">{def.label}</h3>
                                {!def.undeletable && (
                                  <button onClick={() => dispatch({ type: "REMOVE_CARD", column: col, instanceId: card.instanceId })} className="w-8 h-8 rounded-full bg-black/20 hover:bg-black/40 text-white pb-1 flex items-center justify-center -mr-2">×</button>
                                )}
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </Draggable>
                    );
                  })}
                  {provided.placeholder}
                  
                  {/* Plus Button - Pinned Bottom */}
                  <motion.button 
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.95 }}
                    className="w-16 h-16 rounded-full bg-white/10 hover:bg-white/20 border-2 border-dashed border-white/30 text-white flex items-center justify-center mx-auto mt-4"
                    onClick={() => {
                        dispatch({
                          type: "ADD_CARD",
                          column: col,
                          card: { instanceId: Math.random().toString(), definitionId: "wait_ms", values: { time: 500 } }
                        });
                    }}
                  >
                    <Plus size={32} strokeWidth={3} />
                  </motion.button>
                </div>
              )}
            </Droppable>
          </div>
        ))}
      </div>
    </DragDropContext>
  );
}
