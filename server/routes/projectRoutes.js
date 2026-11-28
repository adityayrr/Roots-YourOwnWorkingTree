const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const requireRole = require("../middleware/roleMiddleware");
const {
  getProjects,
  createProject,
  getProject,
  updateProject,
  archiveProject,
  deleteProject,
  addProjectMember,
  removeProjectMember,
} = require("../controllers/projectController");

router.use(authMiddleware);

router.get("/workspace/:workspaceId", getProjects);
router.post(
  "/workspace/:workspaceId",
  requireRole("owner", "manager"),
  createProject
);
router.get("/:id", getProject);
router.put("/:id", requireRole("owner", "manager"), updateProject);
router.patch("/:id/archive", requireRole("owner", "manager"), archiveProject);
router.delete("/:id", requireRole("owner"), deleteProject);
router.post("/:id/members", requireRole("owner", "manager"), addProjectMember);
router.delete(
  "/:id/members/:userId",
  requireRole("owner", "manager"),
  removeProjectMember
);

module.exports = router;
