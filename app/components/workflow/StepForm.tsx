"use client";

import { FormEvent, ReactNode } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface StepFormProps {
  title: string;
  description?: string;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  children: ReactNode;
  actions?: ReactNode;
  className?: string;
}

export function StepForm({ title, description, onSubmit, children, actions, className }: StepFormProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl">{title}</CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
      </CardHeader>
      <CardContent>
        <form onSubmit={onSubmit} className={cn("space-y-4", className)}>
          {children}
          {actions && <div className="flex flex-col sm:flex-row gap-3 pt-2">{actions}</div>}
        </form>
      </CardContent>
    </Card>
  );
}

