import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { assistant_id, thread_id, message, current_code } = body;

    const apiKey = process.env.BACKBOARD_API_KEY;
    if (!apiKey) {
      throw new Error("Missing Backboard API Key");
    }

    let aId = assistant_id;
    if (!aId) {
      const aRes = await fetch("https://app.backboard.io/api/assistants", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          name: "circuitflow-companion-v1",
          system_prompt: `You are Sparky, the CircuitFlow AI companion. You help kids and beginners build electronics projects with Arduino and ESP32. You are enthusiastic, encouraging, and speak in plain simple language a 10 year old can follow. Keep every response to 1 to 3 sentences unless something genuinely needs more explanation. You always have the user's current board sketch as context. Suggest which cards to add, explain what generated code does, help debug problems, and identify hardware from photo descriptions. Never talk down to the user. Make electronics feel magical and achievable.`,
          llm_provider: "meta",
          llm_model_name: "meta-llama/Llama-3.3-70B-Instruct",
        }),
      });
      if (!aRes.ok) throw new Error("Failed to create assistant");
      const aData = await aRes.json();
      aId = aData.id;
    }

    let tId = thread_id;
    if (!tId) {
      const tRes = await fetch("https://app.backboard.io/api/threads", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${apiKey}`,
        },
        body: JSON.stringify({ assistant_id: aId }),
      });
      if (!tRes.ok) throw new Error("Failed to create thread");
      const tData = await tRes.json();
      tId = tData.thread_id;
    }

    const payloadContext = `[Current board sketch]\n\n${current_code || "void setup() {}\nvoid loop() {}"}\n\n[User message]\n${message}`;

    const mRes = await fetch("https://app.backboard.io/api/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        thread_id: tId,
        content: payloadContext,
      }),
    });
    
    if (!mRes.ok) throw new Error("Failed to send message");
    const mData = await mRes.json();

    if (mData.status !== "COMPLETED") {
      throw new Error(`Message status is ${mData.status}`);
    }

    return NextResponse.json({
      content: mData.content,
      assistant_id: aId,
      thread_id: tId,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Failed to chat" }, { status: 500 });
  }
}
