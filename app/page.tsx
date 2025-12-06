"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    // #region agent log
    fetch(
      "http://127.0.0.1:7242/ingest/e5e4c2c7-a48b-4436-8520-8eaa70620c22",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId: "debug-session",
          runId: "pre-fix",
          hypothesisId: "H2",
          location: "app/page.tsx:Home",
          message: "home render",
          data: { page: "home" },
          timestamp: Date.now(),
        }),
      },
    ).catch(() => {});
    // #endregion agent log
  }, []);

  const handleCreatePRD = () => {
    // #region agent log
    fetch(
      "http://127.0.0.1:7242/ingest/e5e4c2c7-a48b-4436-8520-8eaa70620c22",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId: "debug-session",
          runId: "pre-fix",
          hypothesisId: "H1",
          location: "app/page.tsx:handleCreatePRD",
          message: "create PRD click",
          data: { destination: "/prd/new" },
          timestamp: Date.now(),
        }),
      },
    ).catch(() => {});
    // #endregion agent log

    router.push("/prd/new");

    // #region agent log
    fetch(
      "http://127.0.0.1:7242/ingest/e5e4c2c7-a48b-4436-8520-8eaa70620c22",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId: "debug-session",
          runId: "pre-fix",
          hypothesisId: "H1",
          location: "app/page.tsx:handleCreatePRD",
          message: "router push called",
          data: { destination: "/prd/new" },
          timestamp: Date.now(),
        }),
      },
    ).catch(() => {});
    // #endregion agent log
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24">
      <div className="z-10 w-full max-w-5xl">
        <div className="text-center mb-12">
          <h1 className="text-6xl font-bold mb-4 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Ship Right
          </h1>
          <p className="text-xl text-muted-foreground">
            AI-powered PRD generator with LangGraph streaming
          </p>
          <p className="text-sm text-muted-foreground mt-2">
            Watch each step stream live—identity, features, architecture, tech stack, and PRD.
          </p>
        </div>

        <Card className="max-w-2xl mx-auto">
          <CardHeader>
            <CardTitle>Ready to build something amazing?</CardTitle>
            <CardDescription>
              Our 5-step AI workflow transforms your idea into a production-ready PRD.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-5 gap-4 text-center text-sm mb-6">
              <div>
                <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-400 flex items-center justify-center mx-auto mb-2">1</div>
                <div className="font-medium">Identity</div>
              </div>
              <div>
                <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-400 flex items-center justify-center mx-auto mb-2">2</div>
                <div className="font-medium">Features</div>
              </div>
              <div>
                <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-400 flex items-center justify-center mx-auto mb-2">3</div>
                <div className="font-medium">Architecture</div>
              </div>
              <div>
                <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-400 flex items-center justify-center mx-auto mb-2">4</div>
                <div className="font-medium">Tech Stack</div>
              </div>
              <div>
                <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-400 flex items-center justify-center mx-auto mb-2">5</div>
                <div className="font-medium">PRD</div>
              </div>
            </div>

            <Button size="lg" className="w-full" onClick={handleCreatePRD}>
              Create PRD →
            </Button>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
