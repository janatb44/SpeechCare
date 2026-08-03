const DOCUMENTS_KEY =
  "speechcare-documents";

export function getDocuments() {
  try {
    const savedDocuments =
      localStorage.getItem(
        DOCUMENTS_KEY
      );

    return savedDocuments
      ? JSON.parse(savedDocuments)
      : [];
  } catch (error) {
    console.error(
      "Could not load documents:",
      error
    );

    return [];
  }
}

function saveDocuments(
  documents
) {
  localStorage.setItem(
    DOCUMENTS_KEY,
    JSON.stringify(documents)
  );
}

function notifyDocumentUpdate() {
  window.dispatchEvent(
    new Event(
      "speechcare-documents-updated"
    )
  );
}

export function addDocument(
  documentData
) {
  const documents =
    getDocuments();

  const now =
    new Date().toISOString();

  const newDocument = {
    id:
      typeof crypto !==
        "undefined" &&
      typeof crypto.randomUUID ===
        "function"
        ? crypto.randomUUID()
        : `document-${Date.now()}`,

    patientId:
      documentData.patientId,

    title:
      documentData.title ||
      "",

    category:
      documentData.category ||
      "General",

    linkedRecord:
      documentData.linkedRecord ||
      "",

    fileName:
      documentData.fileName ||
      "",

    fileType:
      documentData.fileType ||
      "",

    fileSize:
      documentData.fileSize ||
      0,

    uploadedBy:
      documentData.uploadedBy ||
      "",

    uploadDate:
      documentData.uploadDate ||
      now.substring(0, 10),

    clinicalNote:
      documentData.clinicalNote ||
      "",

    tags:
      Array.isArray(
        documentData.tags
      )
        ? documentData.tags
        : [],

    status:
      documentData.status ||
      "Active",

    createdAt: now,

    updatedAt: now,
  };

  const updatedDocuments = [
    ...documents,
    newDocument,
  ];

  saveDocuments(
    updatedDocuments
  );

  notifyDocumentUpdate();

  return newDocument;
}

export function updateDocument(
  documentId,
  updates
) {
  const documents =
    getDocuments();

  const updatedDocuments =
    documents.map(
      (document) => {
        if (
          String(document.id) !==
          String(documentId)
        ) {
          return document;
        }

        return {
          ...document,
          ...updates,

          updatedAt:
            new Date().toISOString(),
        };
      }
    );

  saveDocuments(
    updatedDocuments
  );

  notifyDocumentUpdate();

  return updatedDocuments.find(
    (document) =>
      String(document.id) ===
      String(documentId)
  );
}

export function deleteDocument(
  documentId
) {
  const documents =
    getDocuments();

  const updatedDocuments =
    documents.filter(
      (document) =>
        String(document.id) !==
        String(documentId)
    );

  saveDocuments(
    updatedDocuments
  );

  notifyDocumentUpdate();
}

export function getDocumentsByPatientId(
  patientId
) {
  return getDocuments()
    .filter(
      (document) =>
        String(
          document.patientId
        ) ===
        String(patientId)
    )
    .sort(
      (first, second) =>
        new Date(
          second.uploadDate ||
          second.createdAt
        ) -
        new Date(
          first.uploadDate ||
          first.createdAt
        )
    );
}

export function getDocumentsByCategory(
  patientId,
  category
) {
  return getDocumentsByPatientId(
    patientId
  ).filter(
    (document) =>
      document.category ===
      category
  );
}