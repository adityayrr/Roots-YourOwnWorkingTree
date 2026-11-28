const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const {
  getComments,
  createComment,
  deleteComment,
} = require("../controllers/commentController");

router.use(authMiddleware);

router.get("/task/:taskId", getComments);
router.post("/task/:taskId", createComment);
router.delete("/:id", deleteComment);

module.exports = router;
