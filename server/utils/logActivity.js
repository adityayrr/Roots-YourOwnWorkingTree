const Activity = require("../models/Activity");

const logActivity = async ({ workspaceId, projectId, actorId, action, entityType, entityId }) => {
  await Activity.create({
    workspaceId,
    projectId,
    actorId,
    action,
    entityType,
    entityId,
  });
};

module.exports = logActivity;
