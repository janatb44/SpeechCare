const API_URL =
  import.meta.env.VITE_API_URL;

export async function apiFetch(
  endpoint,
  options = {}
) {
  const token =
    localStorage.getItem(
      "speechcare-token"
    );

  const response = await fetch(
    `${API_URL}${endpoint}`,
    {
      ...options,

      headers: {
        "Content-Type":
          "application/json",

        ...(token
          ? {
              Authorization:
                `Bearer ${token}`,
            }
          : {}),

        ...(options.headers || {}),
      },
    }
  );

  const contentType =
    response.headers.get(
      "content-type"
    );

  const data =
    contentType?.includes(
      "application/json"
    )
      ? await response.json()
      : null;

  if (!response.ok) {
    throw new Error(
      data?.message ||
        "Something went wrong."
    );
  }

  return data;
}