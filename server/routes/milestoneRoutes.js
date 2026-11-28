const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const {
  getMilestones,
  createMilestone,
  updateMilestone,
  deleteMilestone,
} = require("../controllers/milestoneController");

router.use(authMiddleware);

router.get("/project/:projectId", getMilestones);
router.post("/project/:projectId", createMilestone);
router.put("/:id", updateMilestone);
router.delete("/:id", deleteMilestone);

module.exports = router;
