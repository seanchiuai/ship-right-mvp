import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

export const savePRD = mutation({
  args: {
    projectId: v.id("projects"),
    content: v.string(),
  },
  handler: async (ctx, args) => {
    // Get the current version count for this project
    const existingPRDs = await ctx.db
      .query("prds")
      .withIndex("by_project", (q) => q.eq("projectId", args.projectId))
      .collect();
    
    const version = existingPRDs.length + 1;
    
    return await ctx.db.insert("prds", {
      projectId: args.projectId,
      content: args.content,
      version,
      generatedAt: Date.now(),
    });
  },
});

export const getPRDByProject = query({
  args: { projectId: v.id("projects") },
  handler: async (ctx, args) => {
    const prds = await ctx.db
      .query("prds")
      .withIndex("by_project", (q) => q.eq("projectId", args.projectId))
      .order("desc")
      .collect();
    return prds[0]; // Return the latest version
  },
});
