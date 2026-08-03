const express =
  require("express");

const {
  addNotification,
  getNotification,
  listNotifications,
  readAllNotifications,
  readNotification,
  removeNotification,
} = require("../controllers/notificationController");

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
  asyncHandler(listNotifications)
);

router.get(
  "/:notificationId",
  asyncHandler(getNotification)
);

router.post(
  "/",
  asyncHandler(addNotification)
);

router.patch(
  "/read-all",
  asyncHandler(
    readAllNotifications
  )
);

router.patch(
  "/:notificationId/read",
  asyncHandler(readNotification)
);

router.delete(
  "/:notificationId",
  asyncHandler(removeNotification)
);

module.exports = router;
