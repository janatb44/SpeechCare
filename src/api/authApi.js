import {
  apiFetch,
} from "./api";

export async function loginUser(
  email,
  password
) {
  return apiFetch(
    "/auth/login",
    {
      method: "POST",

      body: JSON.stringify({
        email,
        password,
      }),
    }
  );
}

export async function getCurrentUser() {
  return apiFetch(
    "/auth/me"
  );
}

export function saveAuthSession({
  token,
  user,
}) {
  localStorage.setItem(
    "speechcare-token",
    token
  );

  localStorage.setItem(
    "speechcare-user",
    JSON.stringify(user)
  );
}

export function clearAuthSession() {
  localStorage.removeItem(
    "speechcare-token"
  );

  localStorage.removeItem(
    "speechcare-user"
  );
}

export function getStoredUser() {
  try {
    const savedUser =
      localStorage.getItem(
        "speechcare-user"
      );

    return savedUser
      ? JSON.parse(savedUser)
      : null;
  } catch {
    return null;
  }
}

export function getStoredToken() {
  return localStorage.getItem(
    "speechcare-token"
  );
}