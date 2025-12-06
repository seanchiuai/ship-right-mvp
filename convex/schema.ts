import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  projects: defineTable({
    // Step 1: Identity
    appName: v.string(),
    description: v.string(),
    targetUsers: v.string(),
    valueProp: v.optional(v.string()),

    // Step 2: Features
    desiredFeatures: v.optional(v.array(v.string())),
    mvpFeatures: v.optional(v.array(v.any())),
    roadmap: v.optional(v.any()),

    // Step 3: Architecture
    architectureDiagram: v.optional(v.string()),
    dataModels: v.optional(v.array(v.any())),
    apiRoutes: v.optional(v.array(v.any())),

    // Step 4: Tech Stack
    techStack: v.optional(v.any()),
    stackJustification: v.optional(v.string()),

    // Step 5: PRD
    finalPRD: v.optional(v.string()),

    // Step 6: Build
    sandboxIds: v.optional(v.array(v.string())),
    buildLogs: v.optional(v.array(v.any())),
    deployedUrl: v.optional(v.string()),
    buildStatus: v.optional(v.string()),

    // Metadata
    currentStep: v.number(),
    workflowState: v.any(),
    createdAt: v.number(),
    updatedAt: v.number(),
  }).index("by_creation", ["createdAt"]),

  prds: defineTable({
    projectId: v.id("projects"),
    content: v.string(),
    version: v.number(),
    generatedAt: v.number(),
  }).index("by_project", ["projectId"]),
});
