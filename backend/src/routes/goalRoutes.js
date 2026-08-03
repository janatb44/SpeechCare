const express = require("express");

const {
  addGoal,
  editGoal,
  getGoal,
  listGoals,
  removeGoal,
} = require("../controllers/goalController");

const {
  requireAuth,
} = require("../middleware/authMiddleware");

const asyncHandler =
  require("../utils/asyncHandler");

const router = express.Router();

router.use(requireAuth);

router.get(
  "/",
  asyncHandler(listGoals)
);

router.get(
  "/:goalId",
  asyncHandler(getGoal)
);

router.post(
  "/",
  asyncHandler(addGoal)
);

router.put(
  "/:goalId",
  asyncHandler(editGoal)
);

router.delete(
  "/:goalId",
  asyncHandler(removeGoal)
);

module.exports = router;
