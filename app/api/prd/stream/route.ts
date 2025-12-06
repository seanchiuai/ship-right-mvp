import { spawn } from "child_process";
import { NextRequest } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type WorkflowInput = {
  appName: string;
  description: string;
  targetUsers: string;
  projectId?: string;
};

const STREAM_HEADERS = {
  "Content-Type": "text/event-stream; charset=utf-8",
  "Cache-Control": "no-cache, no-transform",
  Connection: "keep-alive",
};

function parseInputFromUrl(request: NextRequest): WorkflowInput | null {
  const { searchParams } = request.nextUrl;
  const appName = searchParams.get("appName") || "";
  const description = searchParams.get("description") || "";
  const targetUsers = searchParams.get("targetUsers") || "";
  const projectId = searchParams.get("projectId") || undefined;

  if (!appName || !description || !targetUsers) return null;
  return { appName, description, targetUsers, projectId };
}

async function parseInputFromBody(request: NextRequest): Promise<WorkflowInput | null> {
  try {
    const body = await request.json();
    if (!body.appName || !body.description || !body.targetUsers) return null;
    return {
      appName: body.appName,
      description: body.description,
      targetUsers: body.targetUsers,
      projectId: body.projectId,
    };
  } catch {
    return null;
  }
}

function createWorkflowStream(input: WorkflowInput, abortSignal?: AbortSignal) {
  return new ReadableStream({
    start(controller) {
      const encoder = new TextEncoder();
      const pythonPath = process.env.PYTHON_PATH || "python3";
      const python = spawn(pythonPath, ["-m", "lib.langgraph.runner"], {
        cwd: process.cwd(),
        env: { ...process.env },
      });

      const send = (payload: unknown) => {
        controller.enqueue(encoder.encode(`data: ${JSON.stringify(payload)}\n\n`));
      };

      const close = () => {
        if (!controller) return;
        controller.close();
      };

      // Write workflow input to stdin
      python.stdin.write(JSON.stringify(input));
      python.stdin.end();

      python.stdout.on("data", (data) => {
        const lines = data
          .toString()
          .split("\n")
          .filter((line: string) => line.trim());

        for (const line of lines) {
          try {
            const chunk = JSON.parse(line);
            send(chunk);
          } catch {
            // Ignore non-JSON log lines
            console.warn("Skipping non-JSON line:", line);
          }
        }
      });

      python.stderr.on("data", (data) => {
        const errorText = data.toString();
        console.error(`Python stderr: ${errorText}`);

        if (!errorText.includes("UserWarning") && !errorText.includes("deprecation")) {
          send({ type: "error", message: errorText });
        }
      });

      const shutdown = (code?: number | null) => {
        if (code !== 0 && code !== null) {
          send({
            type: "error",
            message: `Workflow failed with exit code ${code}`,
          });
        }
        close();
      };

      python.on("close", shutdown);

      python.on("error", (err) => {
        console.error("Failed to spawn Python process:", err);
        send({
          type: "error",
          message: `Failed to start workflow: ${err.message}`,
        });
        close();
      });

      if (abortSignal) {
        const abortHandler = () => {
          if (!python.killed) {
            python.kill("SIGTERM");
          }
          close();
        };
        abortSignal.addEventListener("abort", abortHandler, { once: true });
      }
    },
  });
}

export async function GET(request: NextRequest) {
  const input = parseInputFromUrl(request);
  if (!input) {
    return new Response("Missing required query params", { status: 400 });
  }

  const stream = createWorkflowStream(input, request.signal);
  return new Response(stream, { headers: STREAM_HEADERS });
}

export async function POST(request: NextRequest) {
  const input = await parseInputFromBody(request);
  if (!input) {
    return new Response("Invalid payload", { status: 400 });
  }

  const stream = createWorkflowStream(input, request.signal);
  return new Response(stream, { headers: STREAM_HEADERS });
}
