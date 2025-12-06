"use client";

import { use, useState } from "react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { StepIndicator } from "@/app/components/workflow/StepIndicator";
import { AgentThinking } from "@/app/components/workflow/AgentThinking";
import { usePRDWorkflow } from "@/hooks/usePRDWorkflow";

export default function PRDWizard({ params }: { params: Promise<{ projectId: string }> }) {
  const { projectId } = use(params);
  const typedProjectId = projectId as Id<"projects">;

  const project = useQuery(api.projects.getProject, { projectId: typedProjectId });
  const { state, startWorkflow } = usePRDWorkflow(typedProjectId);

  const [formData, setFormData] = useState({
    appName: "",
    description: "",
    targetUsers: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await startWorkflow(formData.appName, formData.description, formData.targetUsers);
  };

  const handleDownloadPRD = () => {
    if (!state.finalPRD) return;
    const blob = new Blob([state.finalPRD], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${formData.appName.toLowerCase().replace(/\s+/g, '-')}-prd.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCopyPRD = async () => {
    if (!state.finalPRD) return;
    await navigator.clipboard.writeText(state.finalPRD);
  };

  // Get current step output
  const getCurrentStepOutput = () => {
    if (state.currentStep === 1) return state.valueProp;
    if (state.currentStep === 2) return {
      mvpFeatures: state.mvpFeatures,
      roadmap: state.roadmap
    };
    if (state.currentStep === 3) return {
      architectureDiagram: state.architectureDiagram,
      dataModels: state.dataModels,
      apiRoutes: state.apiRoutes
    };
    if (state.currentStep === 4) return {
      techStack: state.techStack,
      stackJustification: state.stackJustification
    };
    if (state.currentStep === 5) return state.finalPRD;
    return undefined;
  };

  return (
    <div className="container max-w-4xl mx-auto py-12 px-4">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">PRD Generator</h1>
        <p className="text-muted-foreground">
          Follow the steps below to create your Product Requirements Document
        </p>
      </div>

      {/* Step Indicator */}
      {state.currentStep > 0 && (
        <StepIndicator currentStep={state.currentStep} isProcessing={state.isProcessing} />
      )}

      {/* Step 0: Identity Input Form */}
      {state.currentStep === 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Tell us about your app idea</CardTitle>
            <CardDescription>
              Provide basic information to get started
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">App Name</label>
                <Input
                  placeholder="TaskFlow"
                  value={formData.appName}
                  onChange={(e) => setFormData({ ...formData, appName: e.target.value })}
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Description</label>
                <Textarea
                  placeholder="A simple task management app for remote teams..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={4}
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Target Users</label>
                <Input
                  placeholder="Remote workers and distributed teams"
                  value={formData.targetUsers}
                  onChange={(e) => setFormData({ ...formData, targetUsers: e.target.value })}
                  required
                />
              </div>

              <Button type="submit" className="w-full" size="lg" disabled={state.isProcessing}>
                {state.isProcessing ? "Processing..." : "Start PRD Generation →"}
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Steps 1-5: Agent Thinking + Results */}
      {state.currentStep > 0 && (
        <div className="space-y-6">
          {/* Current step processing */}
          <AgentThinking
            currentStep={state.currentStep}
            isProcessing={state.isProcessing}
            output={getCurrentStepOutput()}
          />

          {/* Final PRD Output */}
          {state.currentStep === 5 && !state.isProcessing && state.finalPRD && (
            <Card>
              <CardHeader>
                <CardTitle>Your PRD is Ready!</CardTitle>
                <CardDescription>
                  Download or copy your complete Product Requirements Document
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="prose prose-sm max-w-none bg-muted p-6 rounded-md max-h-96 overflow-y-auto dark:prose-invert">
                  <pre className="whitespace-pre-wrap text-xs font-mono">{state.finalPRD}</pre>
                </div>

                <div className="flex gap-3">
                  <Button onClick={handleDownloadPRD} className="flex-1">
                    Download PRD
                  </Button>
                  <Button
                    variant="outline"
                    onClick={handleCopyPRD}
                    className="flex-1"
                  >
                    Copy to Clipboard
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Error Display */}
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
      )}
    </div>
  );
}
