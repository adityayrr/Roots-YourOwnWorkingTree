const Milestone = require("../models/Milestone");
const Project = require("../models/Project");
const logActivity = require("../utils/logActivity");

const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

const getMilestones = asyncHandler(async (req, res) => {
  const { projectId } = req.params;
  const milestones = await Milestone.find({ projectId });

  res.json(milestones);
});

const createMilestone = asyncHandler(async (req, res) => {
  const { projectId } = req.params;
  const { title, description, dueDate } = req.body;

  const project = await Project.findById(projectId);
  if (!project) {
    res.status(404);
    throw new Error("Project not found");
  }

  const milestone = await Milestone.create({
    projectId,
    title,
    description,
    dueDate,
  });

  await logActivity({
    workspaceId: project.workspaceId,
    projectId,
    actorId: req.user.id,
    action: "created milestone",
    entityType: "Milestone",
    entityId: milestone._id,
  });

  res.status(201).json(milestone);
});

const updateMilestone = asyncHandler(async (req, res) => {
  const milestone = await Milestone.findById(req.params.id);
  if (!milestone) {
    res.status(404);
    throw new Error("Milestone not found");
  }

  const { title, description, dueDate, isCompleted } = req.body;
  if (title !== undefined) milestone.title = title;
  if (description !== undefined) milestone.description = description;
  if (dueDate !== undefined) milestone.dueDate = dueDate;
  if (isCompleted !== undefined) milestone.isCompleted = isCompleted;

  await milestone.save();

  const project = await Project.findById(milestone.projectId);

  await logActivity({
    workspaceId: project.workspaceId,
    projectId: milestone.projectId,
    actorId: req.user.id,
    action: isCompleted !== undefined ? "toggled milestone completion" : "updated milestone",
    entityType: "Milestone",
    entityId: milestone._id,
  });

  res.json(milestone);
});

const deleteMilestone = asyncHandler(async (req, res) => {
  const milestone = await Milestone.findById(req.params.id);
  if (!milestone) {
    res.status(404);
    throw new Error("Milestone not found");
  }

  await Milestone.findByIdAndDelete(req.params.id);

  res.json({ message: "Milestone deleted" });
});

module.exports = {
  getMilestones,
  createMilestone,
  updateMilestone,
  deleteMilestone,
};
