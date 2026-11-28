const Comment = require("../models/Comment");
const Task = require("../models/Task");
const logActivity = require("../utils/logActivity");
const createNotification = require("../utils/createNotification");

const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

const getComments = asyncHandler(async (req, res) => {
  const { taskId } = req.params;
  const comments = await Comment.find({ taskId }).populate(
    "userId",
    "name email avatarSeed"
  );

  res.json(comments);
});

const createComment = asyncHandler(async (req, res) => {
  const { taskId } = req.params;
  const { body } = req.body;

  const task = await Task.findById(taskId);
  if (!task) {
    res.status(404);
    throw new Error("Task not found");
  }

  const comment = await Comment.create({
    taskId,
    userId: req.user.id,
    body,
  });

  await logActivity({
    workspaceId: task.workspaceId,
    projectId: task.projectId,
    actorId: req.user.id,
    action: "added a comment",
    entityType: "Comment",
    entityId: comment._id,
  });

  const notifyUserIds = new Set();

  if (task.createdBy && task.createdBy.toString() !== req.user.id) {
    notifyUserIds.add(task.createdBy.toString());
  }

  if (task.assigneeIds) {
    for (const assigneeId of task.assigneeIds) {
      if (assigneeId.toString() !== req.user.id) {
        notifyUserIds.add(assigneeId.toString());
      }
    }
  }

  for (const userId of notifyUserIds) {
    await createNotification({
      userId,
      workspaceId: task.workspaceId,
      message: `New comment on task "${task.title}"`,
      type: "comment_added",
      entityId: task._id,
    });
  }

  res.status(201).json(comment);
});

const deleteComment = asyncHandler(async (req, res) => {
  const comment = await Comment.findById(req.params.id);
  if (!comment) {
    res.status(404);
    throw new Error("Comment not found");
  }

  await Comment.findByIdAndDelete(req.params.id);

  res.json({ message: "Comment deleted" });
});

module.exports = {
  getComments,
  createComment,
  deleteComment,
};
