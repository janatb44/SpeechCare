const express =
  require("express");

const {
  getMySettings,
  resetMySettings,
  saveMySettings,
} = require("../controllers/settingsController");

const {
  requireAuth,
} = require("../middleware/authMiddleware");

const asyncHandler =
  require("../utils/asyncHandler");

const router =
  express.Router();

router.use(requireAuth);

router.get(
  "/",
  asyncHandler(getMySettings)
);

router.put(
  "/",
  asyncHandler(saveMySettings)
);

router.delete(
  "/",
  asyncHandler(resetMySettings)
);

module.exports = router;
