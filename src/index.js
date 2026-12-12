export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/chat" && request.method === "POST") {
      try {
        if (!env.AI) {
          return Response.json(
            { error: "Workers AI belum terhubung." },
            { status: 503 }
          );
        }

        const body = await request.json();
        const messages = body.messages;

        if (!Array.isArray(messages) || messages.length === 0) {
          return Response.json(
            { error: "Pesan belum diisi." },
            { status: 400 }
          );
        }

        const safeMessages = messages.slice(-20).map((m) => ({
          role: m.role === "assistant" ? "assistant" : "user",
          content: String(m.content || "").slice(0, 4000)
        }));

        const result = await env.AI.run(
          "@cf/google/gemma-4-26b-a4b-it",
          { messages: safeMessages }
        );

        return Response.json({ result });
      } catch (error) {
        return Response.json(
          { error: "Gagal memproses AI. Silakan coba lagi." },
          { status: 500 }
        );
      }
    }

    if (env.ASSETS) {
      return env.ASSETS.fetch(request);
    }

    return new Response("Not Found", { status: 404 });
  }
};
