const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const { getDashboard } = require("../controllers/dashboardController");

router.use(authMiddleware);

router.get("/workspace/:workspaceId", getDashboard);

module.exports = router;
