import { useCallback, useEffect, useRef, useState } from "react";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";

export interface WorkflowState {
  currentStep: number;
  isProcessing: boolean;
  error: string | null;

  // Step outputs (camelCase for UI)
  valueProp?: string;
  mvpFeatures?: Array<{ name: string; description: string; priority: string }>;
  roadmap?: any;
  architectureDiagram?: string;
  dataModels?: any[];
  apiRoutes?: any[];
  techStack?: any;
  stackJustification?: string;
  finalPRD?: string;
}

type RawNodeData = Record<string, unknown>;

function normalizeNodeData(raw: RawNodeData): Partial<WorkflowState> {
  return {
    valueProp: (raw.value_prop as string) ?? (raw.valueProp as string),
    mvpFeatures: (raw.mvp_features as WorkflowState["mvpFeatures"]) ?? raw.mvpFeatures,
    roadmap: raw.roadmap,
    architectureDiagram:
      (raw.architecture_diagram as string) ?? (raw.architectureDiagram as string),
    dataModels: (raw.data_models as any[]) ?? (raw.dataModels as any[]),
    apiRoutes: (raw.api_routes as any[]) ?? (raw.apiRoutes as any[]),
    techStack: raw.tech_stack ?? raw.techStack,
    stackJustification:
      (raw.stack_justification as string) ?? (raw.stackJustification as string),
    finalPRD: (raw.final_prd as string) ?? (raw.finalPRD as string),
  };
}

export function usePRDWorkflow(projectId?: Id<"projects"> | null) {
  const [state, setState] = useState<WorkflowState>({
    currentStep: 0,
    isProcessing: false,
    error: null,
  });

  const updateWorkflowState = useMutation(api.projects.updateWorkflowState);
  const sourceRef = useRef<EventSource | null>(null);

  const closeStream = useCallback(() => {
    if (sourceRef.current) {
      sourceRef.current.close();
      sourceRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => closeStream();
  }, [closeStream]);

  const startWorkflow = useCallback(
    (appName: string, description: string, targetUsers: string) => {
      closeStream();
      setState((prev) => ({
        ...prev,
        isProcessing: true,
        error: null,
        currentStep: 1,
        valueProp: undefined,
        mvpFeatures: undefined,
        roadmap: undefined,
        architectureDiagram: undefined,
        dataModels: undefined,
        apiRoutes: undefined,
        techStack: undefined,
        stackJustification: undefined,
        finalPRD: undefined,
      }));

      const params = new URLSearchParams({
        appName,
        description,
        targetUsers,
      });
      if (projectId) params.append("projectId", projectId);

      const eventSource = new EventSource(`/api/prd/stream?${params.toString()}`);
      sourceRef.current = eventSource;

      eventSource.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          if (data.type === "node_complete") {
            const normalized = normalizeNodeData(data.data || {});
            setState((prev) => {
              const nextStep =
                data.currentStep ??
                data.data?.current_step ??
                data.data?.currentStep ??
                prev.currentStep + 1;

              return {
                ...prev,
                ...normalized,
                currentStep: nextStep,
                isProcessing: true,
              };
            });

            if (projectId) {
              void updateWorkflowState({
                projectId,
                state: data.data,
              }).catch((err) =>
                console.error("Failed to persist workflow state:", err)
              );
            }
          } else if (data.type === "workflow_complete") {
            setState((prev) => ({
              ...prev,
              isProcessing: false,
              currentStep: Math.max(prev.currentStep, 5),
            }));
            closeStream();
          } else if (data.type === "error") {
            setState((prev) => ({
              ...prev,
              isProcessing: false,
              error: data.message ?? "Workflow failed",
            }));
            closeStream();
          }
        } catch (err) {
          console.error("Failed to parse SSE data:", err);
          setState((prev) => ({
            ...prev,
            isProcessing: false,
            error: err instanceof Error ? err.message : "Failed to parse stream",
          }));
          closeStream();
        }
      };

      eventSource.onerror = (event) => {
        console.error("EventSource error:", event);
        setState((prev) => ({
          ...prev,
          isProcessing: false,
          error: "Connection lost. Please try again.",
        }));
        closeStream();
      };
    },
    [closeStream, projectId, updateWorkflowState]
  );

  return { state, startWorkflow };
}
