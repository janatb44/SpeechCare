const path = require("path");

const {
  createDocument,
  deleteDocument,
  getAllDocuments,
  getDocumentById,
  updateDocument,
} = require("../models/documentModel");

const {
  removeStoredFile,
} = require("../services/documentService");

function cleanOptionalText(value) {
  if (
    value === undefined ||
    value === null
  ) {
    return null;
  }

  const cleaned =
    String(value).trim();

  return cleaned || null;
}

function parseTags(value) {
  if (!value) {
    return [];
  }

  if (Array.isArray(value)) {
    return value;
  }

  try {
    const parsed =
      JSON.parse(value);

    return Array.isArray(parsed)
      ? parsed
      : [];
  } catch {
    return String(value)
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean);
  }
}

async function listDocuments(
  request,
  response
) {
  const documents =
    await getAllDocuments({
      patientId:
        request.query.patientId ||
        null,
    });

  return response.json({
    documents,
    count: documents.length,
  });
}

async function getDocument(
  request,
  response
) {
  const document =
    await getDocumentById(
      request.params.documentId
    );

  if (!document) {
    return response.status(404).json({
      message:
        "Document was not found.",
    });
  }

  return response.json({
    document,
  });
}

async function addDocument(
  request,
  response
) {
  if (!request.file) {
    return response.status(400).json({
      message:
        "Please select a file.",
    });
  }

  const {
    patientId,
    title,
    category = "General",
    linkedRecord = "None",
    status = "Active",
    uploadDate = null,
    clinicalNote = null,
    tags = [],
  } = request.body;

  if (!patientId) {
    await removeStoredFile(
      request.file.path
    );

    return response.status(400).json({
      message:
        "Patient is required.",
    });
  }

  if (!title?.trim()) {
    await removeStoredFile(
      request.file.path
    );

    return response.status(400).json({
      message:
        "Document title is required.",
    });
  }

  try {
    const document =
      await createDocument({
        patientId,
        uploadedBy:
          request.user.id,
        title:
          title.trim(),
        category,
        linkedRecord,
        status,
        tags:
          parseTags(tags),
        fileName:
          request.file.originalname,
        storedName:
          request.file.filename,
        filePath:
          request.file.path,
        fileType:
          request.file.mimetype,
        fileSize:
          request.file.size,
        uploadDate:
          uploadDate ||
          new Date()
            .toISOString()
            .slice(0, 10),
        clinicalNote:
          cleanOptionalText(
            clinicalNote
          ),
      });

    return response
      .status(201)
      .json({
        message:
          "Document uploaded successfully.",
        document,
      });
  } catch (error) {
    await removeStoredFile(
      request.file.path
    );

    throw error;
  }
}

async function editDocument(
  request,
  response
) {
  const existing =
    await getDocumentById(
      request.params.documentId
    );

  if (!existing) {
    if (request.file) {
      await removeStoredFile(
        request.file.path
      );
    }

    return response.status(404).json({
      message:
        "Document was not found.",
    });
  }

  const {
    title =
      existing.title,
    category =
      existing.category,
    linkedRecord =
      existing.linkedRecord,
    status =
      existing.status,
    uploadDate =
      existing.uploadDate,
    clinicalNote =
      existing.clinicalNote,
    tags =
      existing.tags,
  } = request.body;

  const newFile =
    request.file || null;

  try {
    const document =
      await updateDocument(
        request.params.documentId,
        {
          title:
            String(title).trim(),
          category,
          linkedRecord,
          status,
          tags:
            parseTags(tags),
          fileName:
            newFile
              ? newFile.originalname
              : existing.fileName,
          storedName:
            newFile
              ? newFile.filename
              : existing.storedName,
          filePath:
            newFile
              ? newFile.path
              : existing.filePath,
          fileType:
            newFile
              ? newFile.mimetype
              : existing.fileType,
          fileSize:
            newFile
              ? newFile.size
              : existing.fileSize,
          uploadDate:
            uploadDate ||
            existing.uploadDate,
          clinicalNote:
            cleanOptionalText(
              clinicalNote
            ),
        }
      );

    if (newFile) {
      await removeStoredFile(
        existing.filePath
      );
    }

    return response.json({
      message:
        "Document updated successfully.",
      document,
    });
  } catch (error) {
    if (newFile) {
      await removeStoredFile(
        newFile.path
      );
    }

    throw error;
  }
}

async function downloadDocument(
  request,
  response
) {
  const document =
    await getDocumentById(
      request.params.documentId
    );

  if (!document) {
    return response.status(404).json({
      message:
        "Document was not found.",
    });
  }

  return response.download(
    path.resolve(
      document.filePath
    ),
    document.fileName
  );
}

async function viewDocument(
  request,
  response
) {
  const document =
    await getDocumentById(
      request.params.documentId
    );

  if (!document) {
    return response.status(404).json({
      message:
        "Document was not found.",
    });
  }

  response.type(
    document.fileType
  );

  return response.sendFile(
    path.resolve(
      document.filePath
    )
  );
}

async function removeDocument(
  request,
  response
) {
  const existing =
    await getDocumentById(
      request.params.documentId
    );

  if (!existing) {
    return response.status(404).json({
      message:
        "Document was not found.",
    });
  }

  await deleteDocument(
    request.params.documentId
  );

  await removeStoredFile(
    existing.filePath
  );

  return response.json({
    message:
      "Document deleted successfully.",
  });
}

module.exports = {
  addDocument,
  downloadDocument,
  editDocument,
  getDocument,
  listDocuments,
  removeDocument,
  viewDocument,
};