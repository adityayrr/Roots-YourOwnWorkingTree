const Notification = require("../models/Notification");

const createNotification = async ({ userId, workspaceId, message, type, entityId }) => {
  await Notification.create({
    userId,
    workspaceId,
    message,
    type,
    entityId,
  });
};

module.exports = createNotification;
