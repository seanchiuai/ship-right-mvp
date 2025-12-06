import { spawn } from 'child_process';
import { NextRequest } from 'next/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  const { projectId, appName, description, targetUsers } = await request.json();

  const stream = new ReadableStream({
    start(controller) {
      const encoder = new TextEncoder();

      // Spawn Python process
      const pythonPath = process.env.PYTHON_PATH || 'python3';
      const python = spawn(pythonPath, ['-m', 'lib.langgraph.runner'], {
        cwd: process.cwd(),
        env: { ...process.env },
      });

      // Write input to stdin
      const input = JSON.stringify({ appName, description, targetUsers });
      python.stdin.write(input);
      python.stdin.end();

      // Stream stdout chunks
      python.stdout.on('data', (data) => {
        const lines = data.toString().split('\n').filter((line: string) => line.trim());

        lines.forEach((line: string) => {
          try {
            const chunk = JSON.parse(line);
            // Send as SSE: "data: {...}\n\n"
            const sseMessage = `data: ${JSON.stringify(chunk)}\n\n`;
            controller.enqueue(encoder.encode(sseMessage));
          } catch (e) {
            // Skip malformed JSON (e.g., debug print statements)
            console.warn('Skipping non-JSON line:', line);
          }
        });
      });

      // Handle errors
      python.stderr.on('data', (data) => {
        const errorText = data.toString();
        console.error(`Python stderr: ${errorText}`);

        // Only send user-facing errors (not library warnings)
        if (!errorText.includes('UserWarning') && !errorText.includes('deprecation')) {
          const errorMessage = `data: ${JSON.stringify({
            type: 'error',
            message: errorText
          })}\n\n`;
          controller.enqueue(encoder.encode(errorMessage));
        }
      });

      // Close stream when done
      python.on('close', (code) => {
        console.log(`Python process exited with code ${code}`);
        if (code !== 0 && code !== null) {
          const errorMessage = `data: ${JSON.stringify({
            type: 'error',
            message: `Workflow failed with exit code ${code}`
          })}\n\n`;
          controller.enqueue(encoder.encode(errorMessage));
        }
        controller.close();
      });

      // Handle spawn errors
      python.on('error', (err) => {
        console.error('Failed to spawn Python process:', err);
        const errorMessage = `data: ${JSON.stringify({
          type: 'error',
          message: `Failed to start workflow: ${err.message}`
        })}\n\n`;
        controller.enqueue(encoder.encode(errorMessage));
        controller.close();
      });
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
    },
  });
}
