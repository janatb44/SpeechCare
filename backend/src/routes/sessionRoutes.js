const express = require("express");

const {
  addSession,
  editSession,
  getSession,
  getSessionForAppointment,
  listSessions,
  removeSession,
} = require("../controllers/sessionController");

const {
  requireAuth,
} = require("../middleware/authMiddleware");

const asyncHandler =
  require("../utils/asyncHandler");

const router = express.Router();

router.use(requireAuth);

router.get(
  "/",
  asyncHandler(listSessions)
);

router.get(
  "/appointment/:appointmentId",
  asyncHandler(
    getSessionForAppointment
  )
);

router.get(
  "/:sessionId",
  asyncHandler(getSession)
);

router.post(
  "/",
  asyncHandler(addSession)
);

router.put(
  "/:sessionId",
  asyncHandler(editSession)
);

router.delete(
  "/:sessionId",
  asyncHandler(removeSession)
);

module.exports = router;
