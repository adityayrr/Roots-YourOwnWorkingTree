const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const {
  getWorkspaceActivities,
  getProjectActivities,
} = require("../controllers/activityController");

router.use(authMiddleware);

router.get("/workspace/:workspaceId", getWorkspaceActivities);
router.get("/project/:projectId", getProjectActivities);

module.exports = router;
