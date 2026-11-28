const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const requireRole = require("../middleware/roleMiddleware");
const {
  getWorkspaces,
  createWorkspace,
  getWorkspace,
  updateWorkspace,
  joinWorkspace,
  getMembers,
  updateMemberRole,
  removeMember,
} = require("../controllers/workspaceController");

router.use(authMiddleware);

router.get("/", getWorkspaces);
router.post("/", createWorkspace);
router.post("/join", joinWorkspace);
router.get("/:id", getWorkspace);
router.put("/:id", requireRole("owner"), updateWorkspace);
router.get("/:id/members", getMembers);
router.put("/:id/members/:userId/role", requireRole("owner"), updateMemberRole);
router.delete("/:id/members/:userId", requireRole("owner"), removeMember);

module.exports = router;
