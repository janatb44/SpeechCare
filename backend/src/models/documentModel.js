const pool = require("../config/database");

function mapDocument(row) {
  if (!row) {
    return null;
  }

  return {
    id: row.id,
    patientId: row.patient_id,
    uploadedBy: row.uploaded_by,
    title: row.title,
    category: row.category,
    linkedRecord: row.linked_record,
    status: row.status,
    tags: Array.isArray(row.tags)
      ? row.tags
      : [],
    fileName: row.file_name,
    storedName: row.stored_name,
    filePath: row.file_path,
    fileType: row.mime_type,
    fileSize: Number(
      row.file_size || 0
    ),
    uploadDate: row.upload_date,
    clinicalNote: row.note,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

async function getAllDocuments({
  patientId = null,
} = {}) {
  const values = [];
  const conditions = [];

  if (patientId) {
    values.push(patientId);

    conditions.push(
      `patient_id = $${values.length}`
    );
  }

  const whereClause =
    conditions.length > 0
      ? `WHERE ${conditions.join(" AND ")}`
      : "";

  const result = await pool.query(
    `
      SELECT
        id,
        patient_id,
        uploaded_by,
        title,
        category,
        linked_record,
        status,
        tags,
        file_name,
        stored_name,
        file_path,
        mime_type,
        file_size,
        upload_date,
        note,
        created_at,
        updated_at
      FROM documents
      ${whereClause}
      ORDER BY created_at DESC
    `,
    values
  );

  return result.rows.map(
    mapDocument
  );
}

async function getDocumentById(
  documentId
) {
  const result = await pool.query(
    `
      SELECT
        id,
        patient_id,
        uploaded_by,
        title,
        category,
        linked_record,
        status,
        tags,
        file_name,
        stored_name,
        file_path,
        mime_type,
        file_size,
        upload_date,
        note,
        created_at,
        updated_at
      FROM documents
      WHERE id = $1
      LIMIT 1
    `,
    [documentId]
  );

  return mapDocument(
    result.rows[0]
  );
}

async function createDocument(data) {
  const result = await pool.query(
    `
      INSERT INTO documents (
        patient_id,
        uploaded_by,
        title,
        category,
        linked_record,
        status,
        tags,
        file_name,
        stored_name,
        file_path,
        mime_type,
        file_size,
        upload_date,
        note
      )
      VALUES (
        $1, $2, $3, $4,
        $5, $6, $7, $8,
        $9, $10, $11, $12,
        $13, $14
      )
      RETURNING id
    `,
    [
      data.patientId,
      data.uploadedBy,
      data.title,
      data.category,
      data.linkedRecord,
      data.status,
      JSON.stringify(
        data.tags || []
      ),
      data.fileName,
      data.storedName,
      data.filePath,
      data.fileType,
      data.fileSize,
      data.uploadDate,
      data.clinicalNote,
    ]
  );

  return getDocumentById(
    result.rows[0].id
  );
}

async function updateDocument(
  documentId,
  data
) {
  const result = await pool.query(
    `
      UPDATE documents
      SET
        title = $1,
        category = $2,
        linked_record = $3,
        status = $4,
        tags = $5,
        file_name = $6,
        stored_name = $7,
        file_path = $8,
        mime_type = $9,
        file_size = $10,
        upload_date = $11,
        note = $12,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = $13
      RETURNING id
    `,
    [
      data.title,
      data.category,
      data.linkedRecord,
      data.status,
      JSON.stringify(
        data.tags || []
      ),
      data.fileName,
      data.storedName,
      data.filePath,
      data.fileType,
      data.fileSize,
      data.uploadDate,
      data.clinicalNote,
      documentId,
    ]
  );

  if (!result.rows[0]) {
    return null;
  }

  return getDocumentById(
    result.rows[0].id
  );
}

async function deleteDocument(
  documentId
) {
  const result = await pool.query(
    `
      DELETE FROM documents
      WHERE id = $1
      RETURNING
        id,
        file_path
    `,
    [documentId]
  );

  return result.rows[0] || null;
}

module.exports = {
  createDocument,
  deleteDocument,
  getAllDocuments,
  getDocumentById,
  updateDocument,
};