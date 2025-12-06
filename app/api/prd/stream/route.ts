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
      const pythonPath = process.env.PYTHON_PATH || `${process.cwd()}/.venv/bin/python`;
      const python = spawn(pythonPath, ["-m", "lib.langgraph.runner"], {
        cwd: process.cwd(),
        env: { ...process.env },
      });
      let closed = false;
      let receivedChunks = 0;
      let sentNodes = 0;

      // #region agent log
      fetch("http://127.0.0.1:7242/ingest/e5e4c2c7-a48b-4436-8520-8eaa70620c22", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId: "debug-session",
          runId: "initial",
          hypothesisId: "H1",
          location: "app/api/prd/stream/route.ts:start",
          message: "start workflow stream",
          data: { pythonPath, input },
          timestamp: Date.now(),
        }),
      }).catch(() => { });
      // #endregion agent log

      const send = (payload: unknown) => {
        controller.enqueue(encoder.encode(`data: ${JSON.stringify(payload)}\n\n`));
      };

      const close = () => {
        // #region agent log
        fetch("http://127.0.0.1:7242/ingest/e5e4c2c7-a48b-4436-8520-8eaa70620c22", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            sessionId: "debug-session",
            runId: "initial",
            hypothesisId: "H2",
            location: "app/api/prd/stream/route.ts:close",
            message: "attempt close",
            data: { alreadyClosed: closed },
            timestamp: Date.now(),
          }),
        }).catch(() => { });
        // #endregion agent log

        if (closed) {
          return;
        }
        closed = true;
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
        receivedChunks += lines.length;

        // #region agent log
        fetch("http://127.0.0.1:7242/ingest/e5e4c2c7-a48b-4436-8520-8eaa70620c22", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            sessionId: "debug-session",
            runId: "initial",
            hypothesisId: "H1",
            location: "app/api/prd/stream/route.ts:stdout",
            message: "python stdout chunk",
            data: { raw: data.toString(), lineCount: lines.length, receivedChunks },
            timestamp: Date.now(),
          }),
        }).catch(() => { });
        // #endregion agent log

        for (const line of lines) {
          try {
            const chunk = JSON.parse(line);
            send(chunk);
            if (chunk.type === "node_complete") {
              sentNodes += 1;
              // #region agent log
              fetch("http://127.0.0.1:7242/ingest/e5e4c2c7-a48b-4436-8520-8eaa70620c22", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  sessionId: "debug-session",
                  runId: "initial",
                  hypothesisId: "H1",
                  location: "app/api/prd/stream/route.ts:stdout-node",
                  message: "node_complete forwarded",
                  data: { node: chunk.node, currentStep: chunk.currentStep, sentNodes },
                  timestamp: Date.now(),
                }),
              }).catch(() => { });
              // #endregion agent log
            }
          } catch (err) {
            // #region agent log
            fetch("http://127.0.0.1:7242/ingest/e5e4c2c7-a48b-4436-8520-8eaa70620c22", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                sessionId: "debug-session",
                runId: "initial",
                hypothesisId: "H1",
                location: "app/api/prd/stream/route.ts:stdout-parse",
                message: "failed to parse stdout line",
                data: { line, error: err instanceof Error ? err.message : String(err) },
                timestamp: Date.now(),
              }),
            }).catch(() => { });
            // #endregion agent log

            // Ignore non-JSON log lines
            console.warn("Skipping non-JSON line:", line);
          }
        }
      });

      python.stderr.on("data", (data) => {
        const errorText = data.toString();
        console.error(`Python stderr: ${errorText}`);

        // #region agent log
        fetch("http://127.0.0.1:7242/ingest/e5e4c2c7-a48b-4436-8520-8eaa70620c22", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            sessionId: "debug-session",
            runId: "initial",
            hypothesisId: "H4",
            location: "app/api/prd/stream/route.ts:stderr",
            message: "python stderr output",
            data: { errorText },
            timestamp: Date.now(),
          }),
        }).catch(() => { });
        // #endregion agent log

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

        // #region agent log
        fetch("http://127.0.0.1:7242/ingest/e5e4c2c7-a48b-4436-8520-8eaa70620c22", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            sessionId: "debug-session",
            runId: "initial",
            hypothesisId: "H2",
            location: "app/api/prd/stream/route.ts:shutdown",
            message: "python close event",
            data: { code },
            timestamp: Date.now(),
          }),
        }).catch(() => { });
        // #endregion agent log

        close();
      };

      python.on("close", shutdown);

      python.on("error", (err) => {
        console.error("Failed to spawn Python process:", err);
        send({
          type: "error",
          message: `Failed to start workflow: ${err.message}`,
        });

        // #region agent log
        fetch("http://127.0.0.1:7242/ingest/e5e4c2c7-a48b-4436-8520-8eaa70620c22", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            sessionId: "debug-session",
            runId: "initial",
            hypothesisId: "H2",
            location: "app/api/prd/stream/route.ts:spawn-error",
            message: "python spawn error",
            data: { error: err instanceof Error ? err.message : String(err) },
            timestamp: Date.now(),
          }),
        }).catch(() => { });
        // #endregion agent log

        close();
      });

      if (abortSignal) {
        const abortHandler = () => {
          if (!python.killed) {
            python.kill("SIGTERM");
          }

          // #region agent log
          fetch("http://127.0.0.1:7242/ingest/e5e4c2c7-a48b-4436-8520-8eaa70620c22", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              sessionId: "debug-session",
              runId: "initial",
              hypothesisId: "H2",
              location: "app/api/prd/stream/route.ts:abort",
              message: "abort signal received",
              data: {},
              timestamp: Date.now(),
            }),
          }).catch(() => { });
          // #endregion agent log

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
