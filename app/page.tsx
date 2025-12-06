"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useRouter } from "next/navigation";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useState } from "react";

export default function Home() {
  const router = useRouter();
  const createProject = useMutation(api.projects.createProject);
  const [isCreating, setIsCreating] = useState(false);

  const handleCreatePRD = async () => {
    setIsCreating(true);
    try {
      // Create new project with placeholder data
      const projectId = await createProject({
        appName: "New Project",
        description: "Describe your app idea...",
        targetUsers: "Who will use this app?",
      });

      // Navigate to wizard
      router.push(`/prd/${projectId}`);
    } catch (error) {
      console.error("Failed to create project:", error);
      setIsCreating(false);
    }
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24">
      <div className="z-10 w-full max-w-5xl">
        <div className="text-center mb-12">
          <h1 className="text-6xl font-bold mb-4 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Ship Right
          </h1>
          <p className="text-xl text-muted-foreground">
            AI-Powered PRD Generator with LangGraph
          </p>
          <p className="text-sm text-muted-foreground mt-2">
            Transform your app ideas into production-ready PRDs in minutes
          </p>
        </div>

        <Card className="max-w-2xl mx-auto">
          <CardHeader>
            <CardTitle>Ready to build something amazing?</CardTitle>
            <CardDescription>
              Our AI-powered workflow will guide you through 5 steps to create a comprehensive PRD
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

            <Button
              size="lg"
              className="w-full"
              onClick={handleCreatePRD}
              disabled={isCreating}
            >
              {isCreating ? "Creating..." : "Create PRD →"}
            </Button>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
