const express = require("express");

const {
  addPatient,
  editPatient,
  getPatient,
  listPatients,
  removePatient,
} = require("../controllers/patientController");

const {
  requireAuth,
} = require("../middleware/authMiddleware");

const router = express.Router();

router.use(requireAuth);

router.get(
  "/",
  listPatients
);

router.get(
  "/:patientId",
  getPatient
);

router.post(
  "/",
  addPatient
);

router.put(
  "/:patientId",
  editPatient
);

router.delete(
  "/:patientId",
  removePatient
);

module.exports = router;
