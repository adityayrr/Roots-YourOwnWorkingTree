const Activity = require("../models/Activity");

const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

const getWorkspaceActivities = asyncHandler(async (req, res) => {
  const { workspaceId } = req.params;
  const activities = await Activity.find({ workspaceId })
    .populate("actorId", "name email avatarSeed")
    .sort({ timestamp: -1 })
    .limit(50);

  res.json(activities);
});

const getProjectActivities = asyncHandler(async (req, res) => {
  const { projectId } = req.params;
  const activities = await Activity.find({ projectId })
    .populate("actorId", "name email avatarSeed")
    .sort({ timestamp: -1 })
    .limit(50);

  res.json(activities);
});

module.exports = {
  getWorkspaceActivities,
  getProjectActivities,
};
