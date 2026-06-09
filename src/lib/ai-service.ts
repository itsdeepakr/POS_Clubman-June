// TanStack Start Server-side AI Concierge API Handler
import { createServerFn } from "@tanstack/react-start";
import { spawn } from "child_process";
import { resolve } from "path";

export type ChatMsg = { id: string; role: "user" | "ai"; text: string; at: number };

/**
 * Server-side function that runs on Node.js.
 * Spawns the Google Antigravity python agent as a secure subprocess,
 * feeding prompt and conversation context to sys.stdin via pipe (no shell interpolation).
 */
export const askStatefulAgent = createServerFn({ method: "POST" })
  .inputValidator((data: { prompt: string; history?: ChatMsg[] }) => data)
  .handler(async ({ data: payload }) => {
    try {
      // Resolve script path relative to project root or from env
      const pythonScriptPath =
        process.env.RAKTIX_AGENT_SCRIPT_PATH ||
        resolve(process.cwd(), "src/lib/agents/concierge-agent.py");

      // Sanitize and validate input
      const sanitizedPrompt = String(payload.prompt || "").slice(0, 2000);
      const sanitizedHistory = (payload.history || []).slice(-20).map((h: ChatMsg) => ({
        role: h.role === "ai" ? "ai" : "user",
        text: String(h.text || "").slice(0, 1000),
      }));

      const queryPayload = JSON.stringify({
        prompt: sanitizedPrompt,
        history: sanitizedHistory,
      });

      // Use spawn with argument array — no shell injection possible
      const result = await new Promise<string>((resolvePromise, reject) => {
        const proc = spawn("python3", [pythonScriptPath], {
          stdio: ["pipe", "pipe", "pipe"],
          timeout: 30_000,
        });

        let stdout = "";
        let stderr = "";

        proc.stdout.on("data", (data: Buffer) => {
          stdout += data.toString();
        });

        proc.stderr.on("data", (data: Buffer) => {
          stderr += data.toString();
        });

        proc.on("close", (code) => {
          if (code !== 0) {
            reject(new Error(`Agent exited with code ${code}: ${stderr}`));
          } else {
            resolvePromise(stdout.trim());
          }
        });

        proc.on("error", reject);

        // Pipe input via stdin — safe, no shell involved
        proc.stdin.write(queryPayload);
        proc.stdin.end();
      });

      const parsed = JSON.parse(result);
      if (parsed.error) {
        console.warn("Antigravity SDK Python Warning:", parsed.error);
        return {
          reply: "Raktix local gateway offline. Falling back to local offline AI core.",
          status: "fallback",
        };
      }
      return {
        reply:
          parsed.reply ||
          "I am Raktix AI Assistant. I can help coordinate bookings or check outstanding dues.",
        status: "success",
      };
    } catch (error: any) {
      console.error("Failed to execute stateful Antigravity Python subprocess:", error);
      return {
        reply: "Raktix local gateway offline. Falling back to local offline AI core.",
        status: "fallback",
      };
    }
  });
