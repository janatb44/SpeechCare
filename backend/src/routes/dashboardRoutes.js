const express = require("express");

const {
  getDashboard,
} = require("../controllers/dashboardController");

const {
  requireAuth,
} = require("../middleware/authMiddleware");

const asyncHandler =
  require("../utils/asyncHandler");

const router = express.Router();

router.use(requireAuth);

router.get(
  "/",
  asyncHandler(getDashboard)
);

module.exports = router;