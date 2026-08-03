import {
  File,
  FileImage,
  FileText,
  FolderOpen,
  Pencil,
  Plus,
  Search,
  Trash2,
  Download,
  Eye,
} from "lucide-react";

import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  Badge,
  Button,
  Card,
  Input,
  Modal,
  StatusDot,
} from "../ui";

import {
  deleteDocument,
  downloadDocument,
  getDocuments,
  updateDocument,
  uploadDocument,
  viewDocument,
} from "../../api/documentApi";
const DOCUMENT_CATEGORIES = [
  "Assessment",
  "Treatment Plan",
  "Session Note",
  "Progress Report",
  "Medical Report",
  "Audiology",
  "Insurance",
  "Home Program",
  "Referral",
  "Consent Form",
  "General",
];

const LINKED_RECORDS = [
  "None",
  "Assessment",
  "Treatment Plan",
  "Goal",
  "Session Note",
  "Progress Review",
  "Appointment",
  "Payment",
];

const DOCUMENT_STATUSES = [
  "Active",
  "Archived",
];

const EMPTY_FORM = {
  title: "",
  category: "General",
  linkedRecord: "None",
  fileName: "",
  fileType: "",
  fileSize: "",
  uploadedBy: "",
  uploadDate:
    new Date()
      .toISOString()
      .substring(0, 10),
  clinicalNote: "",
  tagsText: "",
  status: "Active",
};

function DocumentsTab({
  patientId,
}) {
  const [documents, setDocuments] =
    useState([]);

  const [searchTerm, setSearchTerm] =
    useState("");

  const [categoryFilter, setCategoryFilter] =
    useState("All");

  const [showForm, setShowForm] =
    useState(false);

  const [editingDocument, setEditingDocument] =
    useState(null);

  const [formData, setFormData] =
    useState(EMPTY_FORM);

  const [error, setError] =
    useState("");

  const [message, setMessage] =
    useState("");
  const [selectedFile, setSelectedFile] =
  useState(null);

const [isLoading, setIsLoading] =
  useState(true);

const [isSaving, setIsSaving] =
  useState(false);

 async function loadDocuments() {
  try {
    setIsLoading(true);
    setError("");

    const result =
      await getDocuments(
        patientId
      );

    setDocuments(
      Array.isArray(
        result.documents
      )
        ? result.documents
        : []
    );
  } catch (loadError) {
    setError(
      loadError.message ||
        "Could not load documents."
    );
  } finally {
    setIsLoading(false);
  }
}

useEffect(() => {
  loadDocuments();
}, [patientId]);

  const filteredDocuments =
    useMemo(() => {
      const search =
        searchTerm
          .trim()
          .toLowerCase();

      return documents.filter(
        (document) => {
          const tags =
            Array.isArray(
              document.tags
            )
              ? document.tags.join(" ")
              : "";

          const matchesSearch =
            !search ||
            document.title
              ?.toLowerCase()
              .includes(search) ||
            document.fileName
              ?.toLowerCase()
              .includes(search) ||
            document.clinicalNote
              ?.toLowerCase()
              .includes(search) ||
            tags
              .toLowerCase()
              .includes(search);

          const matchesCategory =
            categoryFilter === "All" ||
            document.category ===
              categoryFilter;

          return (
            matchesSearch &&
            matchesCategory
          );
        }
      );
    }, [
      documents,
      searchTerm,
      categoryFilter,
    ]);

  const analytics =
    useMemo(() => {
      const categories =
        new Set(
          documents.map(
            (document) =>
              document.category
          )
        );

      const activeDocuments =
        documents.filter(
          (document) =>
            document.status ===
            "Active"
        ).length;

      const archivedDocuments =
        documents.filter(
          (document) =>
            document.status ===
            "Archived"
        ).length;

      return {
        total:
          documents.length,

        categories:
          categories.size,

        active:
          activeDocuments,

        archived:
          archivedDocuments,
      };
    }, [documents]);

  function handleChange(event) {
    const {
      name,
      value,
    } = event.target;

    setFormData((current) => ({
      ...current,
      [name]: value,
    }));

    setError("");
    setMessage("");
  }
  function handleFileChange(event) {
  const file =
    event.target.files?.[0] ||
    null;

  setSelectedFile(file);
  setError("");
  setMessage("");

  if (!file) {
    return;
  }

  setFormData((current) => ({
    ...current,
    fileName: file.name,
    fileType:
      file.type ||
      "application/octet-stream",
    fileSize: file.size,
  }));
}

  function openCreateForm() {
    setSelectedFile(null);
    setEditingDocument(null);

    setFormData({
      ...EMPTY_FORM,

      uploadDate:
        new Date()
          .toISOString()
          .substring(0, 10),
    });

    setError("");
    setMessage("");
    setShowForm(true);
  }

  function openEditForm(document) {
    setSelectedFile(null);
    setEditingDocument(
      document
    );

    setFormData({
      ...EMPTY_FORM,
      ...document,

      fileSize:
        document.fileSize || "",

      tagsText:
        Array.isArray(
          document.tags
        )
          ? document.tags.join(", ")
          : "",
    });

    setError("");
    setMessage("");
    setShowForm(true);
  }

  function closeForm() {
    setSelectedFile(null);
    setShowForm(false);
    setEditingDocument(null);
    setFormData(EMPTY_FORM);
    setError("");
  }

  function formatFileSize(
    fileSize
  ) {
    const size =
      Number(fileSize) || 0;

    if (size <= 0) {
      return "Not specified";
    }

    if (size < 1024) {
      return `${size} B`;
    }

    if (
      size <
      1024 * 1024
    ) {
      return `${(
        size / 1024
      ).toFixed(1)} KB`;
    }

    return `${(
      size /
      (1024 * 1024)
    ).toFixed(1)} MB`;
  }

  function formatDate(
    dateValue
  ) {
    if (!dateValue) {
      return "Not set";
    }

    const date =
      new Date(
        `${dateValue}T00:00:00`
      );

    if (
      Number.isNaN(
        date.getTime()
      )
    ) {
      return dateValue;
    }

    return date.toLocaleDateString(
      "en-US",
      {
        month: "short",
        day: "numeric",
        year: "numeric",
      }
    );
  }

  function getDocumentIcon(
    fileType = ""
  ) {
    const type =
      fileType.toLowerCase();

    if (
      type.includes("image")
    ) {
      return (
        <FileImage size={21} />
      );
    }

    if (
      type.includes("pdf") ||
      type.includes("document") ||
      type.includes("text")
    ) {
      return (
        <FileText size={21} />
      );
    }

    return <File size={21} />;
  }

  function getStatusVariant(
    status
  ) {
    return status === "Archived"
      ? "warning"
      : "success";
  }

  function getStatusColor(
    status
  ) {
    return status === "Archived"
      ? "warning"
      : "success";
  }
   async function handleSubmit(event) {
  event.preventDefault();

  if (!formData.title.trim()) {
    setError(
      "Please enter a document title."
    );
    return;
  }

  if (
    !editingDocument &&
    !selectedFile
  ) {
    setError(
      "Please choose a file."
    );
    return;
  }

  const tags =
    formData.tagsText
      .split(",")
      .map((tag) =>
        tag.trim()
      )
      .filter(Boolean);

  const uploadData =
    new FormData();

  uploadData.append(
    "patientId",
    patientId
  );

  uploadData.append(
    "title",
    formData.title.trim()
  );

  uploadData.append(
    "category",
    formData.category
  );

  uploadData.append(
    "linkedRecord",
    formData.linkedRecord
  );

  uploadData.append(
    "status",
    formData.status
  );

  uploadData.append(
    "uploadDate",
    formData.uploadDate
  );

  uploadData.append(
    "clinicalNote",
    formData.clinicalNote.trim()
  );

  uploadData.append(
    "tags",
    JSON.stringify(tags)
  );

  if (selectedFile) {
    uploadData.append(
      "file",
      selectedFile
    );
  }

  try {
    setIsSaving(true);
    setError("");
    setMessage("");

    if (editingDocument) {
      await updateDocument(
        editingDocument.id,
        uploadData
      );

      setMessage(
        "Document updated successfully."
      );
    } else {
      await uploadDocument(
        uploadData
      );

      setMessage(
        "Document uploaded successfully."
      );
    }

    closeForm();
    await loadDocuments();
  } catch (saveError) {
    setError(
      saveError.message ||
        "Could not save the document."
    );
  } finally {
    setIsSaving(false);
  }
}

  async function removeDocument(
  documentId
) {
  const confirmed =
    window.confirm(
      "Delete this document and its uploaded file?"
    );

  if (!confirmed) {
    return;
  }

  try {
    await deleteDocument(
      documentId
    );

    await loadDocuments();

    setMessage(
      "Document deleted."
    );
  } catch (deleteError) {
    setError(
      deleteError.message ||
        "Could not delete the document."
    );
  }
}

  async function toggleArchive(
  document
) {
  try {
    const updateData =
      new FormData();

    updateData.append(
      "status",
      document.status ===
        "Archived"
        ? "Active"
        : "Archived"
    );

    await updateDocument(
      document.id,
      updateData
    );

    await loadDocuments();

    setMessage(
      document.status ===
        "Archived"
        ? "Document restored."
        : "Document archived."
    );
  } catch (updateError) {
    setError(
      updateError.message ||
        "Could not update the document."
    );
  }
}

  function renderTextarea(
    label,
    name,
    placeholder,
    rows = 4
  ) {
    return (
      <label className="ui-field document-form-wide">
        <span className="ui-field-label">
          {label}
        </span>

        <textarea
          rows={rows}
          name={name}
          value={formData[name]}
          onChange={handleChange}
          placeholder={placeholder}
          className="ui-input document-textarea"
        />
      </label>
    );
  }
    return (
    <section className="documents-tab">
      <Card
        variant="glass"
        className="documents-header"
      >
        <div>
          <span>
            Clinical files
          </span>

          <h2>
            Documents
          </h2>

          <p>
            Organize patient-related reports,
            referrals, forms, home programs,
            and other clinical records.
          </p>
        </div>

        <Button
          variant="primary"
          icon={<Plus size={17} />}
          onClick={openCreateForm}
        >
          Add Document
        </Button>
      </Card>

      <section className="documents-summary-grid">
        <Card className="documents-summary-card">
          <div>
            <FolderOpen size={20} />
          </div>

          <span>
            Total Documents
          </span>

          <strong>
            {analytics.total}
          </strong>
        </Card>

        <Card className="documents-summary-card">
          <div>
            <FileText size={20} />
          </div>

          <span>
            Categories
          </span>

          <strong>
            {analytics.categories}
          </strong>
        </Card>

        <Card className="documents-summary-card">
          <div>
            <File size={20} />
          </div>

          <span>
            Active
          </span>

          <strong>
            {analytics.active}
          </strong>
        </Card>

        <Card className="documents-summary-card">
          <div>
            <FolderOpen size={20} />
          </div>

          <span>
            Archived
          </span>

          <strong>
            {analytics.archived}
          </strong>
        </Card>
      </section>

      <Card
        variant="glass"
        padding="small"
        className="documents-toolbar"
      >
        <Input
          type="search"
          value={searchTerm}
          onChange={(event) =>
            setSearchTerm(
              event.target.value
            )
          }
          placeholder="Search title, file name, note, or tags..."
          icon={<Search size={18} />}
        />

        <label className="ui-field">
          <span className="ui-field-label">
            Category
          </span>

          <select
            className="ui-input"
            value={categoryFilter}
            onChange={(event) =>
              setCategoryFilter(
                event.target.value
              )
            }
          >
            <option value="All">
              All categories
            </option>

            {DOCUMENT_CATEGORIES.map(
              (category) => (
                <option
                  key={category}
                  value={category}
                >
                  {category}
                </option>
              )
            )}
          </select>
        </label>
      </Card>

      {message && (
        <div className="document-message success">
          {message}
        </div>
      )}

      {isLoading ? (
        <Card
          variant="soft"
          padding="large"
          className="documents-empty"
        >
          <FolderOpen size={40} />

          <h3>
            Loading documents...
          </h3>

          <p>
            Fetching patient files from PostgreSQL.
          </p>
        </Card>
      ) : filteredDocuments.length === 0 ? (
        <Card
          variant="soft"
          padding="large"
          className="documents-empty"
        >
          <FolderOpen size={40} />

          <h3>
            {searchTerm ||
            categoryFilter !== "All"
              ? "No matching documents"
              : "No documents yet"}
          </h3>

          <p>
            {searchTerm ||
            categoryFilter !== "All"
              ? "Try another search term or category."
              : "Add the first patient document record."}
          </p>

          {!searchTerm &&
            categoryFilter === "All" && (
              <Button
                variant="primary"
                icon={<Plus size={17} />}
                onClick={openCreateForm}
              >
                Add Document
              </Button>
            )}
        </Card>
      ) : (
        <section className="documents-grid">
          {filteredDocuments.map(
            (document) => (
              <Card
                key={document.id}
                interactive
                className="document-card"
              >
                <div className="document-card-top">
                  <div className="document-icon">
                    {getDocumentIcon(
                      document.fileType
                    )}
                  </div>

                  <Badge
                    variant={getStatusVariant(
                      document.status
                    )}
                    size="small"
                  >
                    <StatusDot
                      color={getStatusColor(
                        document.status
                      )}
                    />

                    {document.status}
                  </Badge>
                </div>

                <div className="document-card-heading">
                  <Badge
                    variant="primary"
                    size="small"
                  >
                    {document.category}
                  </Badge>

                  <h3>
                    {document.title}
                  </h3>

                  <p>
                    {document.fileName}
                  </p>
                </div>

                <div className="document-meta-grid">
                  <div>
                    <span>
                      File type
                    </span>

                    <strong>
                      {document.fileType ||
                        "Not specified"}
                    </strong>
                  </div>

                  <div>
                    <span>
                      File size
                    </span>

                    <strong>
                      {formatFileSize(
                        document.fileSize
                      )}
                    </strong>
                  </div>

                  <div>
                    <span>
                      Upload date
                    </span>

                    <strong>
                      {formatDate(
                        document.uploadDate
                      )}
                    </strong>
                  </div>

                  <div>
                    <span>
                      Linked record
                    </span>

                    <strong>
                      {document.linkedRecord ||
                        "None"}
                    </strong>
                  </div>
                </div>

                <div className="document-clinical-note">
                  <span>
                    Clinical note
                  </span>

                  <p>
                    {document.clinicalNote ||
                      "No clinical note added."}
                  </p>
                </div>

                {Array.isArray(
                  document.tags
                ) &&
                  document.tags.length >
                    0 && (
                    <div className="document-tags">
                      {document.tags.map(
                        (tag) => (
                          <Badge
                            key={tag}
                            variant="neutral"
                            size="small"
                          >
                            {tag}
                          </Badge>
                        )
                      )}
                    </div>
                  )}

                <div className="document-card-actions">

  <Button
    variant="secondary"
    size="small"
    icon={<Eye size={15} />}
    onClick={async () => {
      try {
        await viewDocument(document);
      } catch (error) {
        setError(
          error.message ||
          "Could not open the document."
        );
      }
    }}
  >
    View
  </Button>

  <Button
    variant="secondary"
    size="small"
    icon={<Download size={15} />}
    onClick={async () => {
      try {
        await downloadDocument(document);
      } catch (error) {
        setError(
          error.message ||
          "Could not download the document."
        );
      }
    }}
  >
    Download
  </Button>

  <Button
    variant="secondary"
    size="small"
    icon={<Pencil size={15} />}
    onClick={() =>
      openEditForm(document)
    }
  >
    Edit
  </Button>

  <Button
    variant="ghost"
    size="small"
    onClick={() =>
      toggleArchive(document)
    }
  >
    {document.status === "Archived"
      ? "Restore"
      : "Archive"}
  </Button>

  <Button
    variant="ghost"
    size="small"
    icon={<Trash2 size={15} />}
    className="document-delete-button"
    onClick={() =>
      removeDocument(document.id)
    }
  >
    Delete
  </Button>

</div>
              </Card>
            )
          )}
        </section>
      )}
            <Modal
        isOpen={showForm}
        title={
          editingDocument
            ? "Edit Document"
            : "Add Document"
        }
        eyebrow="Patient document"
        description="Upload a real patient file and store its clinical details securely."
        size="large"
        onClose={closeForm}
        footer={
          <>
            <Button
              variant="secondary"
              onClick={closeForm}
            >
              Cancel
            </Button>

            <Button
  type="submit"
  variant="primary"
  form="document-form"
  disabled={isSaving}
>
  {isSaving
    ? "Saving..."
    : editingDocument
      ? "Update Document"
      : "Upload Document"}
</Button>
          </>
        }
      >
        <form
          id="document-form"
          className="document-form-grid"
          onSubmit={handleSubmit}
        >
          <Input
            label="Document title"
            name="title"
            value={formData.title}
            onChange={handleChange}
            placeholder="Example: Initial language assessment"
            className="document-form-wide"
            required
          />

          <label className="ui-field">
            <span className="ui-field-label">
              Category
            </span>

            <select
              name="category"
              value={formData.category}
              onChange={handleChange}
              className="ui-input"
            >
              {DOCUMENT_CATEGORIES.map(
                (category) => (
                  <option
                    key={category}
                    value={category}
                  >
                    {category}
                  </option>
                )
              )}
            </select>
          </label>

          <label className="ui-field">
            <span className="ui-field-label">
              Linked clinical record
            </span>

            <select
              name="linkedRecord"
              value={formData.linkedRecord}
              onChange={handleChange}
              className="ui-input"
            >
              {LINKED_RECORDS.map(
                (record) => (
                  <option
                    key={record}
                    value={record}
                  >
                    {record}
                  </option>
                )
              )}
            </select>
          </label>

         <label className="ui-field document-form-wide">
  <span className="ui-field-label">
    Document file
  </span>

  <input
    type="file"
    accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.webp"
    onChange={handleFileChange}
    className="ui-input"
  />

  <small>
    PDF, DOC, DOCX, JPG, PNG, or WEBP. Maximum size: 10 MB.
  </small>
</label>

{selectedFile && (
  <div className="document-form-wide">
    <strong>
      {selectedFile.name}
    </strong>

    <p>
      {selectedFile.type || "Unknown type"}
      {" • "}
      {formatFileSize(selectedFile.size)}
    </p>
  </div>
)}

{editingDocument &&
  !selectedFile && (
    <div className="document-form-wide">
      <strong>
        Current file:
      </strong>

      <p>
        {editingDocument.fileName}
        {" • "}
        {formatFileSize(
          editingDocument.fileSize
        )}
      </p>
    </div>
  )}

          <Input
            label="Upload date"
            type="date"
            name="uploadDate"
            value={formData.uploadDate}
            onChange={handleChange}
          />

          <Input
            label="Uploaded by"
            name="uploadedBy"
            value={formData.uploadedBy}
            onChange={handleChange}
            placeholder="Therapist or staff member"
          />

          <label className="ui-field">
            <span className="ui-field-label">
              Status
            </span>

            <select
              name="status"
              value={formData.status}
              onChange={handleChange}
              className="ui-input"
            >
              {DOCUMENT_STATUSES.map(
                (status) => (
                  <option
                    key={status}
                    value={status}
                  >
                    {status}
                  </option>
                )
              )}
            </select>
          </label>

          <Input
            label="Tags"
            name="tagsText"
            value={formData.tagsText}
            onChange={handleChange}
            placeholder="speech, assessment, school"
            helperText="Separate tags with commas."
            className="document-form-wide"
          />

          {renderTextarea(
            "Clinical note",
            "clinicalNote",
            "Explain why this document is relevant to the patient record."
          )}

          {error && (
            <div className="document-form-error document-form-wide">
              {error}
            </div>
          )}
        </form>
      </Modal>
    </section>
  );
}

export default DocumentsTab;