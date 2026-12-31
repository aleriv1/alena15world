import { cmsApi } from "../links.js";

// Private calls stay outside the public posts cache and Redux action history.
async function request(path, { token, body, signal } = {}) {
  const headers = { Accept: "application/json" };
  if (token) headers.Authorization = "Bearer " + token;
  if (body) headers["Content-Type"] = "application/json";
  const response = await fetch(cmsApi + path, {
    method: body ? "POST" : "GET",
    headers,
    body: body && JSON.stringify(body),
    credentials: "omit",
    cache: "no-store",
    redirect: "error",
    signal: signal
      ? AbortSignal.any([signal, AbortSignal.timeout(18000)])
      : AbortSignal.timeout(18000),
  });
  const result = await response.json().catch(() => null);
  if (!response.ok || !result) {
    const error = new Error("WordPress request failed");
    error.status = response.status;
    error.code = result?.code;
    throw error;
  }
  return result;
}

export async function signIn(email, password) {
  const { token } = await request("/jwt-auth/v1/token", {
    body: { username: email.trim(), password },
  });
  if (typeof token !== "string" || !token) throw new Error("Missing token");
  return loadSession(token);
}

export async function loadSession(token, signal) {
  const user = await request(
    "/wp/v2/users/me?context=edit&_fields=id,name,capabilities,avatar_urls",
    { token, signal },
  );
  if (!Number.isSafeInteger(user.id) || user.id < 1)
    throw new Error("Missing profile");
  return { user, token };
}

export function canPublish(user) {
  return Boolean(user?.capabilities?.publish_posts);
}

export function canEdit(user, author) {
  const caps = user?.capabilities;
  return Boolean(
    caps?.edit_published_posts &&
      (user.id === author || caps.edit_others_posts),
  );
}

function postUrl(id) {
  if (!Number.isSafeInteger(id) || id < 1) throw new Error("Invalid post ID");
  return "/wp/v2/posts/" + id;
}

export async function readOriginal(token, id, signal) {
  const post = await request(
    postUrl(id) + "?context=edit&_fields=id,title,excerpt,content",
    { token, signal },
  );
  const fields = ["title", "excerpt", "content"];
  if (
    post.id !== id ||
    fields.some((key) => typeof post[key]?.raw !== "string")
  ) {
    throw new Error("Missing original fields");
  }
  return Object.fromEntries(fields.map((key) => [key, post[key].raw]));
}

export async function savePost(token, id, fields, original) {
  const path = id === null ? "/wp/v2/posts" : postUrl(id);
  const body = id === null ? { status: "publish", categories: [2] } : {};
  for (const key of ["title", "excerpt", "content"]) {
    if (fields[key] !== original?.[key]) body[key] = fields[key];
  }
  if (!Object.keys(body).length) return id;
  const post = await request(path, { token, body });
  if (!Number.isSafeInteger(post.id) || post.id < 1 || (id && post.id !== id)) {
    throw new Error("Missing saved post ID");
  }
  return post.id;
}

export function sessionExpired(error) {
  return error?.status === 401 || Boolean(error?.code?.startsWith("jwt_auth_"));
}
