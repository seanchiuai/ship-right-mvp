import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

export const createProject = mutation({
  args: {
    appName: v.string(),
    description: v.string(),
    targetUsers: v.string(),
  },
  handler: async (ctx, args) => {
    const projectId = await ctx.db.insert("projects", {
      appName: args.appName,
      description: args.description,
      targetUsers: args.targetUsers,
      currentStep: 1,
      workflowState: {},
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });
    return projectId;
  },
});

export const updateWorkflowState = mutation({
  args: {
    projectId: v.id("projects"),
    state: v.any(),
  },
  handler: async (ctx, args) => {
    const currentStep =
      (args.state as any).current_step ??
      (args.state as any).currentStep ??
      1;
    const finalPRD =
      (args.state as any).final_prd ??
      (args.state as any).finalPRD;

    const updates: Record<string, any> = {
      workflowState: args.state,
      currentStep,
      updatedAt: Date.now(),
    };

    if (finalPRD) {
      updates.finalPRD = finalPRD;
    }

    await ctx.db.patch(args.projectId, updates);
  },
});

export const getProject = query({
  args: { projectId: v.id("projects") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.projectId);
  },
});

export const listProjects = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("projects").order("desc").collect();
  },
});
