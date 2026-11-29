import { onRequestPost } from "./functions/api/transcribe.js";

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api/transcribe") {
      if (request.method !== "POST") return new Response("Método não permitido", { status: 405 });
      return onRequestPost({ request, env });
    }
    return env.ASSETS.fetch(request);
  },
};
