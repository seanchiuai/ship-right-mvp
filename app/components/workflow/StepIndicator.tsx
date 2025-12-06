import { cn } from "@/lib/utils";
import { Check, Loader2 } from "lucide-react";

interface StepIndicatorProps {
  currentStep: number;
  isProcessing: boolean;
}

const STEPS = [
  { num: 1, label: "Identity" },
  { num: 2, label: "Features" },
  { num: 3, label: "Architecture" },
  { num: 4, label: "Tech Stack" },
  { num: 5, label: "PRD" },
];

export function StepIndicator({ currentStep, isProcessing }: StepIndicatorProps) {
  return (
    <div className="flex items-center justify-between mb-8">
      {STEPS.map((step, idx) => {
        const isCompleted = currentStep > step.num;
        const isCurrent = currentStep === step.num;
        const isPending = currentStep < step.num;

        return (
          <div key={step.num} className="flex items-center flex-1" data-step-indicator>
            <div className="flex flex-col items-center">
              {/* Circle indicator */}
              <div
                className={cn(
                  "w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all",
                  isCompleted && "bg-green-500 border-green-500 text-white",
                  isCurrent && isProcessing && "bg-blue-500 border-blue-500 text-white animate-pulse",
                  isCurrent && !isProcessing && "border-blue-500 text-blue-500",
                  isPending && "border-gray-300 text-gray-400"
                )}
              >
                {isCompleted && <Check className="w-5 h-5" />}
                {isCurrent && isProcessing && <Loader2 className="w-5 h-5 animate-spin" />}
                {isCurrent && !isProcessing && step.num}
                {isPending && step.num}
              </div>

              {/* Label */}
              <span
                data-step-label={step.label}
                className={cn(
                  "text-sm mt-2 font-medium",
                  isCompleted && "text-green-600",
                  isCurrent && "text-blue-600",
                  isPending && "text-gray-400"
                )}
              >
                {step.label}
              </span>
            </div>

            {/* Connector line */}
            {idx < STEPS.length - 1 && (
              <div
                className={cn(
                  "h-0.5 flex-1 mx-2 mb-6",
                  currentStep > step.num ? "bg-green-500" : "bg-gray-300"
                )}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
