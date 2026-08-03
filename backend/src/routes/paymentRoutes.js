const express = require("express");

const {
  addPayment,
  editPayment,
  getPayment,
  listPayments,
  removePayment,
} = require("../controllers/paymentController");

const {
  requireAuth,
} = require("../middleware/authMiddleware");

const asyncHandler =
  require("../utils/asyncHandler");

const router = express.Router();

router.use(requireAuth);

router.get(
  "/",
  asyncHandler(listPayments)
);

router.get(
  "/:paymentId",
  asyncHandler(getPayment)
);

router.post(
  "/",
  asyncHandler(addPayment)
);

router.put(
  "/:paymentId",
  asyncHandler(editPayment)
);

router.delete(
  "/:paymentId",
  asyncHandler(removePayment)
);

module.exports = router;
