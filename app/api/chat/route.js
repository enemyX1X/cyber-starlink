import { NextResponse } from "next/server";

export async function POST(req) {
  try {
    // --- AUTH CHECK (token) ---
    const authHeader = req.headers.get("authorization");
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return NextResponse.json(
        { error: "Unauthorized: Missing token" },
        { status: 401 }
      );
    }

    const token = authHeader.split(" ")[1];

    // Example validation
    if (token !== process.env.APP_TOKEN) {
      return NextResponse.json(
        { error: "Unauthorized: Invalid token" },
        { status: 401 }
      );
    }

    // --- Body ---
    const { messages } = await req.json();

    // --- API key check ---
    if (!process.env.OPENROUTER_API_KEY) {
      return NextResponse.json(
        { error: "Missing OpenRouter key" },
        { status: 500 }
      );
    }

    // --- Forwarding to OpenRouter ---
    const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
      },
      body: JSON.stringify({
        model: "deepseek/deepseek-chat",
        messages,
      }),
    });

    const data = await res.json();

    if (!res.ok) {
      return NextResponse.json(data, { status: res.status });
    }

    return NextResponse.json(data);

  } catch (err) {
    console.error("💥 /api/chat error:", err);
    return NextResponse.json(
      { error: "Server failed to reach DeepSeek" },
      { status: 500 }
    );
  }
}
