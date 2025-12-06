import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";

interface AgentThinkingProps {
  currentStep: number;
  isProcessing: boolean;
  output?: string | object;
}

const STEP_NAMES: Record<number, string> = {
  1: "Identity Analysis",
  2: "Feature Planning",
  3: "Architecture Design",
  4: "Tech Stack Selection",
  5: "PRD Generation",
};

export function AgentThinking({ currentStep, isProcessing, output }: AgentThinkingProps) {
  if (currentStep === 0) return null;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg">
            Step {currentStep}: {STEP_NAMES[currentStep]}
          </CardTitle>
          {isProcessing && (
            <Badge variant="outline" className="animate-pulse">
              Processing...
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent>
        {isProcessing && !output ? (
          <div className="space-y-2">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-4 w-5/6" />
          </div>
        ) : (
          <div className="prose prose-sm max-w-none dark:prose-invert">
            {typeof output === 'string' ? (
              <p className="text-sm whitespace-pre-wrap">{output}</p>
            ) : (
              <pre className="text-xs bg-muted p-3 rounded-md overflow-x-auto">
                {JSON.stringify(output, null, 2)}
              </pre>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
