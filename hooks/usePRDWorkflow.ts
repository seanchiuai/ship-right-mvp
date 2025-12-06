import { useState, useCallback } from 'react';
import { useMutation } from 'convex/react';
import { api } from '@/convex/_generated/api';
import { Id } from '@/convex/_generated/dataModel';

export interface WorkflowState {
  currentStep: number;
  isProcessing: boolean;
  error: string | null;

  // Step outputs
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

export function usePRDWorkflow(projectId: Id<"projects">) {
  const [state, setState] = useState<WorkflowState>({
    currentStep: 0,
    isProcessing: false,
    error: null,
  });

  const updateWorkflowState = useMutation(api.projects.updateWorkflowState);

  const startWorkflow = useCallback(async (
    appName: string,
    description: string,
    targetUsers: string
  ) => {
    setState(prev => ({ ...prev, isProcessing: true, error: null, currentStep: 0 }));

    try {
      const response = await fetch('/api/prd/stream', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ projectId, appName, description, targetUsers }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      if (!response.body) {
        throw new Error('No response body');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n\n');

          // Keep the last incomplete line in the buffer
          buffer = lines.pop() || '';

          for (const line of lines) {
            if (line.trim().startsWith('data: ')) {
              try {
                const jsonStr = line.slice(6); // Remove 'data: ' prefix
                const data = JSON.parse(jsonStr);

                if (data.type === 'node_complete') {
                  // Update local state
                  setState(prev => ({
                    ...prev,
                    currentStep: data.currentStep,
                    ...data.data, // Merge node outputs (value_prop, mvp_features, etc.)
                  }));

                  // Persist to Convex
                  await updateWorkflowState({
                    projectId,
                    state: data.data,
                  });
                } else if (data.type === 'workflow_complete') {
                  setState(prev => ({ ...prev, isProcessing: false }));
                } else if (data.type === 'error') {
                  setState(prev => ({
                    ...prev,
                    isProcessing: false,
                    error: data.message,
                  }));
                }
              } catch (parseError) {
                console.error('Failed to parse SSE data:', line, parseError);
              }
            }
          }
        }
      } catch (readError) {
        console.error('Stream reading error:', readError);
        setState(prev => ({
          ...prev,
          isProcessing: false,
          error: readError instanceof Error ? readError.message : 'Stream reading failed',
        }));
      }
    } catch (error) {
      console.error('Workflow error:', error);
      setState(prev => ({
        ...prev,
        isProcessing: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred',
      }));
    }
  }, [projectId, updateWorkflowState]);

  return { state, startWorkflow };
}
