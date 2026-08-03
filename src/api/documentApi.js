const API_URL =
  import.meta.env.VITE_API_URL;

function getToken() {
  return localStorage.getItem(
    "speechcare-token"
  );
}

export async function getDocuments(
  patientId
) {
  const token = getToken();

  const response = await fetch(
    `${API_URL}/documents?patientId=${patientId}`,
    {
      headers: {
        Authorization:
          `Bearer ${token}`,
      },
    }
  );

  const data =
    await response.json();

  if (!response.ok) {
    throw new Error(
      data.message ||
        "Could not load documents."
    );
  }

  return data;
}

export async function uploadDocument(
  formData
) {
  const token = getToken();

  const response = await fetch(
    `${API_URL}/documents`,
    {
      method: "POST",

      headers: {
        Authorization:
          `Bearer ${token}`,
      },

      body: formData,
    }
  );

  const data =
    await response.json();

  if (!response.ok) {
    throw new Error(
      data.message ||
        "Could not upload the document."
    );
  }

  return data;
}

export async function updateDocument(
  documentId,
  formData
) {
  const token = getToken();

  const response = await fetch(
    `${API_URL}/documents/${documentId}`,
    {
      method: "PUT",

      headers: {
        Authorization:
          `Bearer ${token}`,
      },

      body: formData,
    }
  );

  const data =
    await response.json();

  if (!response.ok) {
    throw new Error(
      data.message ||
        "Could not update the document."
    );
  }

  return data;
}

export async function deleteDocument(
  documentId
) {
  const token = getToken();

  const response = await fetch(
    `${API_URL}/documents/${documentId}`,
    {
      method: "DELETE",

      headers: {
        Authorization:
          `Bearer ${token}`,
      },
    }
  );

  const data =
    await response.json();

  if (!response.ok) {
    throw new Error(
      data.message ||
        "Could not delete the document."
    );
  }

  return data;
}

export async function downloadDocument(
  document
) {
  const token = getToken();

  const response = await fetch(
    `${API_URL}/documents/${document.id}/download`,
    {
      headers: {
        Authorization:
          `Bearer ${token}`,
      },
    }
  );

  if (!response.ok) {
    throw new Error(
      "Could not download the document."
    );
  }

  const fileBlob =
    await response.blob();

  const fileUrl =
    URL.createObjectURL(
      fileBlob
    );

  const downloadLink =
    window.document.createElement(
      "a"
    );

  downloadLink.href =
    fileUrl;

  downloadLink.download =
    document.fileName;

  downloadLink.click();

  URL.revokeObjectURL(
    fileUrl
  );
}

export async function viewDocument(
  document
) {
  const token = getToken();

  const response = await fetch(
    `${API_URL}/documents/${document.id}/view`,
    {
      headers: {
        Authorization:
          `Bearer ${token}`,
      },
    }
  );

  if (!response.ok) {
    throw new Error(
      "Could not open the document."
    );
  }

  const fileBlob =
    await response.blob();

  const fileUrl =
    URL.createObjectURL(
      fileBlob
    );

  window.open(
    fileUrl,
    "_blank",
    "noopener,noreferrer"
  );

  window.setTimeout(() => {
    URL.revokeObjectURL(
      fileUrl
    );
  }, 60000);
}