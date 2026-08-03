const express = require("express");

const {
  addDocument,
  downloadDocument,
  editDocument,
  getDocument,
  listDocuments,
  removeDocument,
  viewDocument,
} = require("../controllers/documentController");

const {
  requireAuth,
} = require("../middleware/authMiddleware");

const asyncHandler =
  require("../utils/asyncHandler");

const upload =
  require("../middleware/uploadMiddleware");

const router = express.Router();

router.use(requireAuth);

router.get(
  "/",
  asyncHandler(listDocuments)
);

router.get(
  "/:documentId/download",
  asyncHandler(downloadDocument)
);

router.get(
  "/:documentId/view",
  asyncHandler(viewDocument)
);

router.get(
  "/:documentId",
  asyncHandler(getDocument)
);

router.post(
  "/",
  upload.single("file"),
  asyncHandler(addDocument)
);

router.put(
  "/:documentId",
  upload.single("file"),
  asyncHandler(editDocument)
);

router.delete(
  "/:documentId",
  asyncHandler(removeDocument)
);

module.exports = router;