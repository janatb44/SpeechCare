const express =
  require("express");

const {
  addAppointment,
  editAppointment,
  getAppointment,
  listAppointments,
  removeAppointment,
} = require("../controllers/appointmentController");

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
  asyncHandler(listAppointments)
);

router.get(
  "/:appointmentId",
  asyncHandler(getAppointment)
);

router.post(
  "/",
  asyncHandler(addAppointment)
);

router.put(
  "/:appointmentId",
  asyncHandler(editAppointment)
);

router.delete(
  "/:appointmentId",
  asyncHandler(removeAppointment)
);

module.exports = router;
