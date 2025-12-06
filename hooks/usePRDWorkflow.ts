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
  const savePRD = useMutation(api.prds.savePRD);
  const sourceRef = useRef<EventSource | null>(null);
  const prdSavedRef = useRef(false);

  const closeStream = useCallback(() => {
    if (sourceRef.current) {
      sourceRef.current.close();
      sourceRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => closeStream();
  }, [closeStream]);

  const resetWorkflow = useCallback(() => {
    closeStream();
    prdSavedRef.current = false;
    setState({ currentStep: 0, isProcessing: false, error: null });
  }, [closeStream]);

  const startWorkflow = useCallback(
    (
      appName: string,
      description: string,
      targetUsers: string,
      projectIdOverride?: Id<"projects"> | null
    ) => {
      closeStream();
      prdSavedRef.current = false;
      const effectiveProjectId = projectIdOverride ?? projectId ?? null;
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
      if (effectiveProjectId) params.append("projectId", effectiveProjectId);

      // #region agent log
      fetch(
        "http://127.0.0.1:7242/ingest/e5e4c2c7-a48b-4436-8520-8eaa70620c22",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            sessionId: "debug-session",
            runId: "client-pre-fix",
            hypothesisId: "H3",
            location: "hooks/usePRDWorkflow.ts:startWorkflow",
            message: "EventSource start",
            data: { appName, hasProjectId: Boolean(projectId) },
            timestamp: Date.now(),
          }),
        },
      ).catch(() => {});
      // #endregion agent log

      const eventSource = new EventSource(`/api/prd/stream?${params.toString()}`);
      sourceRef.current = eventSource;

      eventSource.onopen = () => {
        // #region agent log
        fetch(
          "http://127.0.0.1:7242/ingest/e5e4c2c7-a48b-4436-8520-8eaa70620c22",
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              sessionId: "debug-session",
              runId: "client-pre-fix",
              hypothesisId: "H3",
              location: "hooks/usePRDWorkflow.ts:onopen",
              message: "EventSource open",
              data: {},
              timestamp: Date.now(),
            }),
          },
        ).catch(() => {});
        // #endregion agent log
      };

      eventSource.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          const nodeType = data.type ?? data.node;
          // #region agent log
          fetch(
            "http://127.0.0.1:7242/ingest/e5e4c2c7-a48b-4436-8520-8eaa70620c22",
            {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                sessionId: "debug-session",
                runId: "client-pre-fix",
                hypothesisId: "H3",
                location: "hooks/usePRDWorkflow.ts:onmessage",
                message: "EventSource message received",
                data: { nodeType, raw: event.data.slice(0, 200) },
                timestamp: Date.now(),
              }),
            },
          ).catch(() => {});
          // #endregion agent log

          if (data.type === "node_complete") {
            const normalized = normalizeNodeData(data.data || {});
            const finalPRDFromNode =
              (data.data?.final_prd as string | undefined) ??
              (data.data?.finalPRD as string | undefined);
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
                isProcessing: !finalPRDFromNode,
              };
            });

            if (effectiveProjectId) {
              void updateWorkflowState({
                projectId: effectiveProjectId,
                state: data.data,
              }).catch((err) =>
                console.error("Failed to persist workflow state:", err)
              );

              if (finalPRDFromNode && !prdSavedRef.current) {
                prdSavedRef.current = true;
                void savePRD({
                  projectId: effectiveProjectId,
                  content: finalPRDFromNode,
                }).catch((err) =>
                  console.error("Failed to save PRD:", err)
                );
              }
            } else if (
              ((data.data?.final_prd as string | undefined) ??
                (data.data?.finalPRD as string | undefined)) &&
              !prdSavedRef.current
            ) {
              console.warn(
                "PRD generated but no projectId provided; skipping Convex save"
              );
            }

            // #region agent log
            fetch(
              "http://127.0.0.1:7242/ingest/e5e4c2c7-a48b-4436-8520-8eaa70620c22",
              {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  sessionId: "debug-session",
                  runId: "client-pre-fix",
                  hypothesisId: "H3",
                  location: "hooks/usePRDWorkflow.ts:onmessage",
                  message: "node_complete received",
                  data: { node: data.node ?? data.type, currentStep: data.currentStep ?? data.data?.current_step },
                  timestamp: Date.now(),
                }),
              },
            ).catch(() => {});
            // #endregion agent log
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
              error:
                (typeof data.message === "string" && data.message.length <= 240
                  ? data.message
                  : "Workflow failed. Please retry."),
            }));
            closeStream();
          }
        } catch (err) {
          console.error("Failed to parse SSE data:", err);

          // #region agent log
          fetch(
            "http://127.0.0.1:7242/ingest/e5e4c2c7-a48b-4436-8520-8eaa70620c22",
            {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                sessionId: "debug-session",
                runId: "client-pre-fix",
                hypothesisId: "H4",
                location: "hooks/usePRDWorkflow.ts:onmessage",
                message: "parse failure",
                data: { error: err instanceof Error ? err.message : String(err), raw: event.data },
                timestamp: Date.now(),
              }),
            },
          ).catch(() => {});
          // #endregion agent log

          setState((prev) => ({
            ...prev,
            isProcessing: false,
            error: "We lost the stream. Please try again.",
          }));
          closeStream();
        }
      };

      eventSource.onerror = (event) => {
        console.error("EventSource error:", event);

        // #region agent log
        fetch(
          "http://127.0.0.1:7242/ingest/e5e4c2c7-a48b-4436-8520-8eaa70620c22",
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              sessionId: "debug-session",
              runId: "client-pre-fix",
              hypothesisId: "H4",
              location: "hooks/usePRDWorkflow.ts:onerror",
              message: "EventSource error",
              data: { readyState: eventSource.readyState },
              timestamp: Date.now(),
            }),
          },
        ).catch(() => {});
        // #endregion agent log

        setState((prev) => ({
          ...prev,
          isProcessing: false,
          error: "Connection lost. Please try again.",
        }));
        closeStream();
      };
    },
    [closeStream, projectId, savePRD, updateWorkflowState]
  );

  return { state, startWorkflow, resetWorkflow };
}
