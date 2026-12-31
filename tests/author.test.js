import assert from "node:assert/strict";
import test from "node:test";
import {
  canEdit,
  canPublish,
  loadSession,
  readOriginal,
  savePost,
  sessionExpired,
  signIn,
} from "../src/store/author.js";

const token = "test-session";
const author = {
  id: 7,
  name: "Алена",
  capabilities: { publish_posts: true, edit_published_posts: true },
};
const fields = {
  title: "Трамвай",
  excerpt: "",
  content:
    '<!-- wp:paragraph --><p>Мой <a href="/tram">трамвай</a></p><!-- /wp:paragraph -->',
};

function mockCms(t, ...replies) {
  const calls = [];
  t.mock.method(globalThis, "fetch", async (url, options) => {
    const { method, headers, body } = options;
    calls.push({
      url: new URL(url),
      method,
      authorization: headers.Authorization,
      body: body && JSON.parse(body),
    });
    assert.equal(options.credentials, "omit");
    assert.equal(options.cache, "no-store");
    assert.equal(options.redirect, "error");
    assert.ok(replies.length, "Unexpected WordPress request");
    const reply = replies.shift();
    return reply instanceof Response ? reply : Response.json(reply);
  });
  return calls;
}

test("sign-in sends the email and password once, then fetches the profile with a token", async (t) => {
  const calls = mockCms(t, { token }, author);
  const session = await signIn("  name@example.test ", " a test password ");
  assert.deepEqual(session, { user: author, token });
  assert.equal(calls.length, 2);
  const [login, profile] = calls;
  assert.equal(
    login.url.href,
    "https://cms.alena15world.ru/wp-json/jwt-auth/v1/token",
  );
  assert.equal(login.method, "POST");
  assert.equal(login.authorization, undefined);
  assert.deepEqual(login.body, {
    username: "name@example.test",
    password: " a test password ",
  });
  assert.equal(profile.url.pathname, "/wp-json/wp/v2/users/me");
  assert.equal(profile.url.searchParams.get("context"), "edit");
  const profileFields = profile.url.searchParams.get("_fields").split(",");
  assert.ok(profileFields.includes("capabilities"));
  assert.ok(profileFields.includes("avatar_urls"));
  assert.equal(profile.method, "GET");
  assert.equal(profile.body, undefined);
  assert.equal(profile.authorization, "Bearer " + token);
});

test("incomplete credentials or a missing user ID do not start a session", async (t) => {
  mockCms(t, { token: "" }, { name: "Алена" });
  await assert.rejects(signIn("name@example.test", "sample"), /Missing token/);
  await assert.rejects(loadSession(token), /Missing profile/);
});

test("permissions distinguish owners, editors and visitors", () => {
  assert.equal(canPublish(null), false);
  assert.equal(canEdit(null, 7), false);
  assert.equal(canPublish(author), true);
  assert.equal(canEdit(author, 7), true);
  assert.equal(canEdit(author, 11), false);
  assert.equal(canEdit({ id: 7, capabilities: {} }, 7), false);
  const editor = {
    ...author,
    capabilities: { ...author.capabilities, edit_others_posts: true },
  };
  assert.equal(canEdit(editor, 11), true);
});

test("the editor uses original WordPress markup and only updates changed fields", async (t) => {
  const calls = mockCms(
    t,
    {
      id: 88,
      title: { raw: fields.title },
      excerpt: { raw: "" },
      content: { raw: fields.content, rendered: "<p>Мой трамвай</p>" },
    },
    { id: 88 },
  );
  const original = await readOriginal(token, 88);
  assert.deepEqual(original, fields);
  assert.equal(calls[0].method, "GET");
  assert.equal(calls[0].url.pathname, "/wp-json/wp/v2/posts/88");
  assert.equal(calls[0].url.searchParams.get("context"), "edit");
  assert.equal(calls[0].authorization, "Bearer " + token);
  assert.equal(await savePost(token, 88, fields, original), 88);
  assert.equal(calls.length, 1);
  const title = "Трамвай с цветами";
  assert.equal(await savePost(token, 88, { ...fields, title }, original), 88);
  assert.equal(calls[1].method, "POST");
  assert.equal(calls[1].url.pathname, "/wp-json/wp/v2/posts/88");
  assert.equal(calls[1].authorization, "Bearer " + token);
  assert.deepEqual(calls[1].body, { title });
});

test("a new post is published in the diary category", async (t) => {
  const calls = mockCms(t, Response.json({ id: 89 }, { status: 201 }));
  assert.equal(await savePost(token, null, fields), 89);
  assert.equal(calls[0].url.pathname, "/wp-json/wp/v2/posts");
  assert.equal(calls[0].method, "POST");
  assert.equal(calls[0].authorization, "Bearer " + token);
  assert.deepEqual(calls[0].body, {
    ...fields,
    status: "publish",
    categories: [2],
  });
});

test("invalid post IDs, incomplete originals and mismatched saves are rejected", async (t) => {
  const calls = mockCms(
    t,
    { id: 88, content: { rendered: "<p>Text</p>" } },
    { id: 89 },
    { id: 0 },
  );
  for (const id of [0, -1, 1.5, "88/edit", Number.MAX_SAFE_INTEGER + 1]) {
    await assert.rejects(readOriginal(token, id), /Invalid post ID/);
    await assert.rejects(savePost(token, id, fields), /Invalid post ID/);
  }
  assert.equal(calls.length, 0);
  await assert.rejects(readOriginal(token, 88), /Missing original fields/);
  await assert.rejects(
    savePost(token, 88, fields, { ...fields, title: "0" }),
    /Missing saved post ID/,
  );
  await assert.rejects(savePost(token, null, fields), /Missing saved post ID/);
});

test("expired sessions and permission errors are handled separately", async (t) => {
  mockCms(
    t,
    Response.json({ code: "rest_not_logged_in" }, { status: 401 }),
    Response.json({ code: "jwt_auth_invalid_token" }, { status: 403 }),
    Response.json({ code: "rest_cannot_edit" }, { status: 403 }),
  );
  await assert.rejects(loadSession(token), sessionExpired);
  await assert.rejects(readOriginal(token, 88), sessionExpired);
  await assert.rejects(
    savePost(token, 88, fields),
    (error) =>
      error.status === 403 &&
      error.code === "rest_cannot_edit" &&
      !sessionExpired(error),
  );
});
