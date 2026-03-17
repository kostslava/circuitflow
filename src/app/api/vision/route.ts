import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { imageBase64, assistant_id, thread_id } = body;

    const apiKey = process.env.BACKBOARD_API_KEY;
    if (!apiKey) throw new Error("Missing Backboard API Key");

    let aId = assistant_id;
    if (!aId) {
      const aRes = await fetch("https://app.backboard.io/api/assistants", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${apiKey}` },
        body: JSON.stringify({
          name: "circuitflow-scanner-v1",
          system_prompt: `You are an electronics hardware identifier embedded in CircuitFlow, a visual programming tool for beginners using Arduino and ESP32... (system prompt included dynamically relative to context). Respond ONLY with a JSON object.`,
          llm_provider: "anthropic",
          llm_model_name: "claude-3-haiku-20240307",
        }),
      });
      if (!aRes.ok) throw new Error("Failed to create vision assistant");
      aId = (await aRes.json()).id;
    }

    let tId = thread_id;
    if (!tId) {
      const tRes = await fetch("https://app.backboard.io/api/threads", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${apiKey}` },
        body: JSON.stringify({ assistant_id: aId }),
      });
      if (!tRes.ok) throw new Error("Failed to create vision thread");
      tId = (await tRes.json()).thread_id;
    }

    const payload = [
      { type: "image", source: { type: "base64", media_type: "image/jpeg", data: imageBase64 } },
      { type: "text", text: "Analyze the provided image and identify the electronic component. Respond ONLY with a JSON object." }
    ];

    const mRes = await fetch("https://app.backboard.io/api/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json", "Authorization": `Bearer ${apiKey}` },
      body: JSON.stringify({ thread_id: tId, content: payload }),
    });

    if (!mRes.ok) throw new Error("Failed to send vision message");
    const mData = await mRes.json();

    if (mData.status !== "COMPLETED") throw new Error(`Status: ${mData.status}`);

    let parsed;
    try {
      // Strip backticks if any were accidentally wrapped
      const raw = mData.content.replace(/```json/g, "").replace(/```/g, "").trim();
      parsed = JSON.parse(raw);
    } catch(e) {
      throw new Error("Failed to parse JSON response");
    }

    return NextResponse.json({
      content: parsed,
      assistant_id: aId,
      thread_id: tId,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
