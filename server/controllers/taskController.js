const Task = require("../models/Task");
const Comment = require("../models/Comment");
const Project = require("../models/Project");
const logActivity = require("../utils/logActivity");
const createNotification = require("../utils/createNotification");

const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

const getTasks = asyncHandler(async (req, res) => {
  const { projectId } = req.params;
  const { assignee, priority, status, myFocus } = req.query;

  const filter = { projectId };

  if (myFocus === "true") {
    filter.assigneeIds = req.user.id;
  } else if (assignee) {
    filter.assigneeIds = assignee;
  }

  if (priority) filter.priority = priority;
  if (status) filter.status = status;

  const tasks = await Task.find(filter);

  res.json(tasks);
});

const createTask = asyncHandler(async (req, res) => {
  const { projectId } = req.params;
  const { title, description, assigneeIds, priority, status, dueDate, labels, attachments } = req.body;

  const project = await Project.findById(projectId);
  if (!project) {
    res.status(404);
    throw new Error("Project not found");
  }

  const task = await Task.create({
    projectId,
    workspaceId: project.workspaceId,
    title,
    description,
    assigneeIds,
    priority,
    status,
    dueDate,
    labels,
    attachments,
    createdBy: req.user.id,
  });

  await logActivity({
    workspaceId: project.workspaceId,
    projectId,
    actorId: req.user.id,
    action: "created task",
    entityType: "Task",
    entityId: task._id,
  });

  if (assigneeIds && assigneeIds.length > 0) {
    for (const assigneeId of assigneeIds) {
      if (assigneeId.toString() !== req.user.id) {
        await createNotification({
          userId: assigneeId,
          workspaceId: project.workspaceId,
          message: `You were assigned to task "${title}"`,
          type: "task_assigned",
          entityId: task._id,
        });
      }
    }
  }

  res.status(201).json(task);
});

const getTask = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id)
    .populate("assigneeIds", "name email avatarSeed")
    .populate("createdBy", "name email avatarSeed");

  if (!task) {
    res.status(404);
    throw new Error("Task not found");
  }

  res.json(task);
});

const updateTask = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id);
  if (!task) {
    res.status(404);
    throw new Error("Task not found");
  }

  const { title, description, assigneeIds, priority, status, dueDate, labels, attachments } = req.body;
  if (title !== undefined) task.title = title;
  if (description !== undefined) task.description = description;
  if (assigneeIds !== undefined) task.assigneeIds = assigneeIds;
  if (priority !== undefined) task.priority = priority;
  if (status !== undefined) task.status = status;
  if (dueDate !== undefined) task.dueDate = dueDate;
  if (labels !== undefined) task.labels = labels;
  if (attachments !== undefined) task.attachments = attachments;

  await task.save();

  await logActivity({
    workspaceId: task.workspaceId,
    projectId: task.projectId,
    actorId: req.user.id,
    action: "updated task",
    entityType: "Task",
    entityId: task._id,
  });

  res.json(task);
});

const updateTaskStatus = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id);
  if (!task) {
    res.status(404);
    throw new Error("Task not found");
  }

  task.status = req.body.status;
  await task.save();

  await logActivity({
    workspaceId: task.workspaceId,
    projectId: task.projectId,
    actorId: req.user.id,
    action: `changed task status to ${req.body.status}`,
    entityType: "Task",
    entityId: task._id,
  });

  if (task.assigneeIds && task.assigneeIds.length > 0) {
    for (const assigneeId of task.assigneeIds) {
      if (assigneeId.toString() !== req.user.id) {
        await createNotification({
          userId: assigneeId,
          workspaceId: task.workspaceId,
          message: `Task "${task.title}" status changed to ${req.body.status}`,
          type: "task_status_changed",
          entityId: task._id,
        });
      }
    }
  }

  res.json(task);
});

const deleteTask = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id);
  if (!task) {
    res.status(404);
    throw new Error("Task not found");
  }

  await Comment.deleteMany({ taskId: task._id });

  await logActivity({
    workspaceId: task.workspaceId,
    projectId: task.projectId,
    actorId: req.user.id,
    action: "deleted task",
    entityType: "Task",
    entityId: task._id,
  });

  await Task.findByIdAndDelete(req.params.id);

  res.json({ message: "Task deleted" });
});

module.exports = {
  getTasks,
  createTask,
  getTask,
  updateTask,
  updateTaskStatus,
  deleteTask,
};
