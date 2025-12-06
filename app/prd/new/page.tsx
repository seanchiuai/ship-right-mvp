"use client";

import { FormEvent, useMemo, useState } from "react";
import { useMutation } from "convex/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { StepIndicator } from "@/app/components/workflow/StepIndicator";
import { AgentThinking } from "@/app/components/workflow/AgentThinking";
import { StepForm } from "@/app/components/workflow/StepForm";
import { usePRDWorkflow } from "@/hooks/usePRDWorkflow";
import { Badge } from "@/components/ui/badge";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";

export default function NewPRDPage() {
  const [projectId, setProjectId] = useState<Id<"projects"> | null>(null);
  const createProject = useMutation(api.projects.createProject);
  const { state, startWorkflow } = usePRDWorkflow(projectId);
  const [formData, setFormData] = useState({
    appName: "",
    description: "",
    targetUsers: "",
  });

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    let effectiveProjectId = projectId;

    if (!effectiveProjectId) {
      effectiveProjectId = await createProject({
        appName: formData.appName,
        description: formData.description,
        targetUsers: formData.targetUsers,
      });
      setProjectId(effectiveProjectId);
    }

    await startWorkflow(
      formData.appName,
      formData.description,
      formData.targetUsers,
      effectiveProjectId
    );
  };

  const handleDownloadPRD = () => {
    if (!state.finalPRD) return;
    const blob = new Blob([state.finalPRD], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${formData.appName || "prd"}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCopyPRD = async () => {
    if (!state.finalPRD) return;
    await navigator.clipboard.writeText(state.finalPRD);
  };

  const currentStepOutput = useMemo(() => {
    switch (state.currentStep) {
      case 1:
        return state.valueProp;
      case 2:
        return {
          mvpFeatures: state.mvpFeatures,
          roadmap: state.roadmap,
        };
      case 3:
        return {
          architectureDiagram: state.architectureDiagram,
          dataModels: state.dataModels,
          apiRoutes: state.apiRoutes,
        };
      case 4:
        return {
          techStack: state.techStack,
          stackJustification: state.stackJustification,
        };
      case 5:
        return state.finalPRD;
      default:
        return undefined;
    }
  }, [state]);

  return (
    <main className="container max-w-6xl mx-auto py-12 px-4 space-y-8">
      <div className="space-y-3 text-center">
        <Badge variant="outline" className="mx-auto w-fit">
          5-step LangGraph workflow
        </Badge>
        <h1 className="text-4xl font-bold tracking-tight">Generate your PRD in minutes</h1>
        <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
          Provide your app idea once. Watch each step stream in real-time—identity, features, architecture,
          tech stack, and final PRD.
        </p>
      </div>

      {(state.currentStep > 0 || state.isProcessing) && (
        <StepIndicator currentStep={state.currentStep || 1} isProcessing={state.isProcessing} />
      )}

      <div className="grid gap-6 lg:grid-cols-[1.05fr,1.1fr]">
        <StepForm
          title="Describe your product idea"
          description="We’ll use this once across all 5 steps. You can tweak copy before generating."
          onSubmit={handleSubmit}
          actions={
            <Button type="submit" size="lg" className="w-full sm:w-auto" disabled={state.isProcessing}>
              {state.isProcessing ? "Generating..." : "Generate PRD"}
            </Button>
          }
        >
          <div>
            <label className="block text-sm font-medium mb-2">App name</label>
            <Input
              value={formData.appName}
              onChange={(e) => setFormData((prev) => ({ ...prev, appName: e.target.value }))}
              placeholder="TaskFlow"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Description</label>
            <Textarea
              value={formData.description}
              onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
              rows={4}
              placeholder="A lightweight Kanban for freelancers to manage multiple clients..."
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Target users</label>
            <Input
              value={formData.targetUsers}
              onChange={(e) => setFormData((prev) => ({ ...prev, targetUsers: e.target.value }))}
              placeholder="Freelancers and solopreneurs"
              required
            />
          </div>

        </StepForm>

        <div className="space-y-4">
          <AgentThinking
            currentStep={state.currentStep || 1}
            isProcessing={state.isProcessing}
            output={currentStepOutput}
          />

          {state.valueProp && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Identity</CardTitle>
                <CardDescription>Generated value proposition</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm whitespace-pre-wrap">{state.valueProp}</p>
              </CardContent>
            </Card>
          )}

          {state.mvpFeatures && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">MVP features</CardTitle>
                <CardDescription>Prioritized feature list with roadmap</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="space-y-2">
                  {state.mvpFeatures.map((feature, idx) => (
                    <div key={idx} className="rounded-md border p-3">
                      <div className="flex items-center justify-between">
                        <p className="font-medium">{feature.name}</p>
                        <Badge variant="secondary">{feature.priority}</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">{feature.description}</p>
                    </div>
                  ))}
                </div>
                {state.roadmap && (
                  <>
                    <Separator />
                    <div className="text-sm">
                      <p className="font-medium mb-1">Roadmap</p>
                      <pre className="bg-muted rounded-md p-3 text-xs whitespace-pre-wrap overflow-x-auto">
                        {JSON.stringify(state.roadmap, null, 2)}
                      </pre>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          )}

          {state.architectureDiagram && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Architecture</CardTitle>
                <CardDescription>Diagram, data models, and API routes</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <p className="font-medium text-sm mb-1">Mermaid diagram</p>
                  <pre className="bg-muted rounded-md p-3 text-xs whitespace-pre-wrap overflow-x-auto">
                    {state.architectureDiagram}
                  </pre>
                </div>
                {state.dataModels && (
                  <div>
                    <p className="font-medium text-sm mb-1">Data models</p>
                    <pre className="bg-muted rounded-md p-3 text-xs whitespace-pre-wrap overflow-x-auto">
                      {JSON.stringify(state.dataModels, null, 2)}
                    </pre>
                  </div>
                )}
                {state.apiRoutes && (
                  <div>
                    <p className="font-medium text-sm mb-1">API routes</p>
                    <pre className="bg-muted rounded-md p-3 text-xs whitespace-pre-wrap overflow-x-auto">
                      {JSON.stringify(state.apiRoutes, null, 2)}
                    </pre>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {state.techStack && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Tech stack</CardTitle>
                <CardDescription>Recommendations with justification</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <pre className="bg-muted rounded-md p-3 text-xs whitespace-pre-wrap overflow-x-auto">
                  {JSON.stringify(state.techStack, null, 2)}
                </pre>
                {state.stackJustification && (
                  <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                    {state.stackJustification}
                  </p>
                )}
              </CardContent>
            </Card>
          )}

          {state.finalPRD && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">PRD</CardTitle>
                <CardDescription>Full markdown output</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="prose prose-sm max-w-none bg-muted p-4 rounded-md max-h-96 overflow-y-auto dark:prose-invert">
                  <pre className="whitespace-pre-wrap text-xs font-mono">{state.finalPRD}</pre>
                </div>
                <div className="flex gap-3">
                  <Button onClick={handleDownloadPRD} className="flex-1">
                    Download
                  </Button>
                  <Button variant="outline" onClick={handleCopyPRD} className="flex-1">
                    Copy
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {state.error && (
            <Card className="border-red-300 bg-red-50 dark:bg-red-950 dark:border-red-800">
              <CardHeader>
                <CardTitle className="text-red-600 dark:text-red-400">Error</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-red-600 dark:text-red-400">{state.error}</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </main>
  );
}

