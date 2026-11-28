require("dotenv").config({ path: require("path").resolve(__dirname, "../.env") });
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const User = require("../models/User");
const Workspace = require("../models/Workspace");
const WorkspaceMember = require("../models/WorkspaceMember");
const Project = require("../models/Project");
const ProjectMember = require("../models/ProjectMember");
const Task = require("../models/Task");
const Comment = require("../models/Comment");
const Milestone = require("../models/Milestone");
const Activity = require("../models/Activity");
const Notification = require("../models/Notification");

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to MongoDB");

    await User.deleteMany({});
    await Workspace.deleteMany({});
    await WorkspaceMember.deleteMany({});
    await Project.deleteMany({});
    await ProjectMember.deleteMany({});
    await Task.deleteMany({});
    await Comment.deleteMany({});
    await Milestone.deleteMany({});
    await Activity.deleteMany({});
    await Notification.deleteMany({});
    console.log("Cleared all collections");

    const passwordHash = await bcrypt.hash("Demo@123", 10);

    const aarav = await User.create({
      name: "Aarav Sharma",
      email: "owner@roots.dev",
      passwordHash,
      avatarSeed: "aarav",
    });

    const priya = await User.create({
      name: "Priya Nair",
      email: "manager@roots.dev",
      passwordHash,
      avatarSeed: "priya",
    });

    const rohan = await User.create({
      name: "Rohan Verma",
      email: "member@roots.dev",
      passwordHash,
      avatarSeed: "rohan",
    });

    console.log("Created 3 users");

    const workspace = await Workspace.create({
      name: "Cavern Studio",
      description: "A deep underground creative studio",
      ownerId: aarav._id,
      inviteCode: "MOSS-492",
    });

    console.log("Created workspace: Cavern Studio");

    await WorkspaceMember.create([
      { workspaceId: workspace._id, userId: aarav._id, role: "owner" },
      { workspaceId: workspace._id, userId: priya._id, role: "manager" },
      { workspaceId: workspace._id, userId: rohan._id, role: "member" },
    ]);

    console.log("Created 3 workspace members");

    const now = new Date();

    const overgrowth = await Project.create({
      workspaceId: workspace._id,
      name: "OVERGROWTH",
      description: "Main platform UI redesign",
      ownerId: aarav._id,
      startDate: new Date(now.getFullYear(), now.getMonth() - 2, now.getDate()),
      endDate: new Date(now.getFullYear(), now.getMonth() + 2, now.getDate()),
      status: "active",
    });

    const sporeApi = await Project.create({
      workspaceId: workspace._id,
      name: "SPORE API",
      description: "Backend API microservices",
      ownerId: priya._id,
      startDate: new Date(now.getFullYear(), now.getMonth() - 1, now.getDate()),
      endDate: new Date(now.getFullYear(), now.getMonth() + 3, now.getDate()),
      status: "active",
    });

    console.log("Created 2 projects");

    await ProjectMember.create([
      { projectId: overgrowth._id, userId: aarav._id },
      { projectId: overgrowth._id, userId: priya._id },
      { projectId: overgrowth._id, userId: rohan._id },
      { projectId: sporeApi._id, userId: aarav._id },
      { projectId: sporeApi._id, userId: priya._id },
      { projectId: sporeApi._id, userId: rohan._id },
    ]);

    console.log("Created 6 project members");

    const daysFromNow = (d) => new Date(now.getTime() + d * 24 * 60 * 60 * 1000);

    const overgrowthTasks = await Task.create([
      {
        projectId: overgrowth._id,
        workspaceId: workspace._id,
        title: "Design landing page mockup",
        description: "Create high-fidelity mockups for the new landing page",
        assigneeIds: [priya._id],
        priority: "High",
        status: "Done",
        dueDate: daysFromNow(-10),
        createdBy: aarav._id,
      },
      {
        projectId: overgrowth._id,
        workspaceId: workspace._id,
        title: "Build dashboard components",
        description: "Develop reusable dashboard widget components",
        assigneeIds: [rohan._id],
        priority: "High",
        status: "In Progress",
        dueDate: daysFromNow(3),
        createdBy: aarav._id,
      },
      {
        projectId: overgrowth._id,
        workspaceId: workspace._id,
        title: "Implement auth flow",
        description: "Build the complete authentication user flow",
        assigneeIds: [aarav._id],
        priority: "Medium",
        status: "Review",
        dueDate: daysFromNow(7),
        createdBy: priya._id,
      },
      {
        projectId: overgrowth._id,
        workspaceId: workspace._id,
        title: "Add dark mode toggle",
        description: "Implement dark mode theme switching functionality",
        assigneeIds: [rohan._id],
        priority: "Low",
        status: "To Do",
        dueDate: daysFromNow(14),
        createdBy: aarav._id,
      },
      {
        projectId: overgrowth._id,
        workspaceId: workspace._id,
        title: "Optimize image assets",
        description: "Compress and optimize all image assets for performance",
        assigneeIds: [priya._id],
        priority: "Medium",
        status: "To Do",
        dueDate: daysFromNow(-5),
        createdBy: aarav._id,
      },
    ]);

    const sporeApiTasks = await Task.create([
      {
        projectId: sporeApi._id,
        workspaceId: workspace._id,
        title: "Setup Express server",
        description: "Initialize Express server with middleware configuration",
        assigneeIds: [aarav._id],
        priority: "High",
        status: "Done",
        dueDate: daysFromNow(-20),
        createdBy: priya._id,
      },
      {
        projectId: sporeApi._id,
        workspaceId: workspace._id,
        title: "Design database schema",
        description: "Design and implement all MongoDB schemas",
        assigneeIds: [priya._id],
        priority: "High",
        status: "Done",
        dueDate: daysFromNow(-15),
        createdBy: priya._id,
      },
      {
        projectId: sporeApi._id,
        workspaceId: workspace._id,
        title: "Build auth endpoints",
        description: "Implement JWT authentication endpoints",
        assigneeIds: [aarav._id],
        priority: "High",
        status: "In Progress",
        dueDate: daysFromNow(2),
        createdBy: aarav._id,
      },
      {
        projectId: sporeApi._id,
        workspaceId: workspace._id,
        title: "Write API documentation",
        description: "Document all REST API endpoints with examples",
        assigneeIds: [rohan._id],
        priority: "Medium",
        status: "To Do",
        dueDate: daysFromNow(7),
        createdBy: priya._id,
      },
      {
        projectId: sporeApi._id,
        workspaceId: workspace._id,
        title: "Implement rate limiting",
        description: "Add rate limiting middleware to protect API endpoints",
        assigneeIds: [priya._id],
        priority: "Low",
        status: "To Do",
        dueDate: daysFromNow(21),
        createdBy: aarav._id,
      },
    ]);

    console.log("Created 10 tasks");

    await Comment.create([
      {
        taskId: overgrowthTasks[0]._id,
        userId: aarav._id,
        body: "The mockups look fantastic. Approved for development.",
      },
      {
        taskId: overgrowthTasks[1]._id,
        userId: priya._id,
        body: "Make sure to follow the design system tokens for spacing.",
      },
      {
        taskId: overgrowthTasks[2]._id,
        userId: rohan._id,
        body: "Should we use refresh tokens or just extend the JWT expiry?",
      },
      {
        taskId: sporeApiTasks[2]._id,
        userId: priya._id,
        body: "Remember to add input validation on all auth routes.",
      },
      {
        taskId: sporeApiTasks[3]._id,
        userId: aarav._id,
        body: "Use OpenAPI spec format for the documentation.",
      },
    ]);

    console.log("Created 5 comments");

    await Milestone.create([
      {
        projectId: overgrowth._id,
        title: "Alpha Release",
        description: "Initial alpha version with core UI components",
        dueDate: daysFromNow(-14),
        isCompleted: true,
      },
      {
        projectId: overgrowth._id,
        title: "Beta Launch",
        description: "Public beta with all major features implemented",
        dueDate: daysFromNow(30),
        isCompleted: false,
      },
      {
        projectId: sporeApi._id,
        title: "API v1 Stable",
        description: "Stable version 1 of all core API endpoints",
        dueDate: daysFromNow(-7),
        isCompleted: true,
      },
      {
        projectId: sporeApi._id,
        title: "Production Deploy",
        description: "Production deployment with monitoring and scaling",
        dueDate: daysFromNow(60),
        isCompleted: false,
      },
    ]);

    console.log("Created 4 milestones");

    await Activity.create([
      {
        workspaceId: workspace._id,
        projectId: overgrowth._id,
        actorId: aarav._id,
        action: "created project OVERGROWTH",
        entityType: "Project",
        entityId: overgrowth._id,
        timestamp: daysFromNow(-60),
      },
      {
        workspaceId: workspace._id,
        projectId: sporeApi._id,
        actorId: priya._id,
        action: "created project SPORE API",
        entityType: "Project",
        entityId: sporeApi._id,
        timestamp: daysFromNow(-30),
      },
      {
        workspaceId: workspace._id,
        projectId: overgrowth._id,
        actorId: aarav._id,
        action: "created task Design landing page mockup",
        entityType: "Task",
        entityId: overgrowthTasks[0]._id,
        timestamp: daysFromNow(-25),
      },
      {
        workspaceId: workspace._id,
        projectId: overgrowth._id,
        actorId: priya._id,
        action: "completed task Design landing page mockup",
        entityType: "Task",
        entityId: overgrowthTasks[0]._id,
        timestamp: daysFromNow(-10),
      },
      {
        workspaceId: workspace._id,
        projectId: sporeApi._id,
        actorId: aarav._id,
        action: "created task Setup Express server",
        entityType: "Task",
        entityId: sporeApiTasks[0]._id,
        timestamp: daysFromNow(-28),
      },
      {
        workspaceId: workspace._id,
        projectId: sporeApi._id,
        actorId: aarav._id,
        action: "completed task Setup Express server",
        entityType: "Task",
        entityId: sporeApiTasks[0]._id,
        timestamp: daysFromNow(-20),
      },
      {
        workspaceId: workspace._id,
        projectId: overgrowth._id,
        actorId: aarav._id,
        action: "updated task Build dashboard components to In Progress",
        entityType: "Task",
        entityId: overgrowthTasks[1]._id,
        timestamp: daysFromNow(-3),
      },
      {
        workspaceId: workspace._id,
        projectId: sporeApi._id,
        actorId: priya._id,
        action: "completed milestone API v1 Stable",
        entityType: "Milestone",
        entityId: sporeApi._id,
        timestamp: daysFromNow(-7),
      },
      {
        workspaceId: workspace._id,
        actorId: rohan._id,
        action: "joined workspace Cavern Studio",
        entityType: "Workspace",
        entityId: workspace._id,
        timestamp: daysFromNow(-55),
      },
      {
        workspaceId: workspace._id,
        projectId: overgrowth._id,
        actorId: priya._id,
        action: "moved task Implement auth flow to Review",
        entityType: "Task",
        entityId: overgrowthTasks[2]._id,
        timestamp: daysFromNow(-1),
      },
    ]);

    console.log("Created 10 activity entries");

    await Notification.create([
      {
        userId: aarav._id,
        workspaceId: workspace._id,
        message: "Priya Nair completed task Design landing page mockup",
        type: "task_completed",
        entityId: overgrowthTasks[0]._id,
        isRead: true,
      },
      {
        userId: aarav._id,
        workspaceId: workspace._id,
        message: "Rohan Verma commented on Implement auth flow",
        type: "comment_added",
        entityId: overgrowthTasks[2]._id,
        isRead: false,
      },
      {
        userId: priya._id,
        workspaceId: workspace._id,
        message: "You have been assigned to Optimize image assets",
        type: "task_assigned",
        entityId: overgrowthTasks[4]._id,
        isRead: true,
      },
      {
        userId: priya._id,
        workspaceId: workspace._id,
        message: "Aarav Sharma commented on Build auth endpoints",
        type: "comment_added",
        entityId: sporeApiTasks[2]._id,
        isRead: false,
      },
      {
        userId: rohan._id,
        workspaceId: workspace._id,
        message: "You have been assigned to Build dashboard components",
        type: "task_assigned",
        entityId: overgrowthTasks[1]._id,
        isRead: false,
      },
      {
        userId: rohan._id,
        workspaceId: workspace._id,
        message: "Aarav Sharma commented on Write API documentation",
        type: "comment_added",
        entityId: sporeApiTasks[3]._id,
        isRead: true,
      },
    ]);

    console.log("Created 6 notifications");

    console.log("\n🌿 Seed completed successfully!");
    console.log("Demo credentials:");
    console.log("  Owner:   owner@roots.dev   / Demo@123");
    console.log("  Manager: manager@roots.dev / Demo@123");
    console.log("  Member:  member@roots.dev  / Demo@123");

    await mongoose.disconnect();
    console.log("Disconnected from MongoDB");
    process.exit(0);
  } catch (err) {
    console.error("Seed failed:", err);
    await mongoose.disconnect();
    process.exit(1);
  }
};

seed();
