import assert from "node:assert/strict";
import test from "node:test";
import { configureStore } from "@reduxjs/toolkit";
import { api } from "../src/store/diaryApi.js";

const fullPage = Array.from({ length: 100 }, (_, i) => ({
  id: 101 - i,
  date: "2026-03-01T10:00:00",
  title: { rendered: "Запись " + (101 - i) },
}));
const oldest = { id: 1, date: "2011-06-02T09:00:00", title: { rendered: "Лето" } };

function queryCalendar(t, ...replies) {
  const calls = [];
  t.mock.method(globalThis, "fetch", async (request) => {
    calls.push(request);
    assert.ok(replies.length, "Unexpected calendar request");
    const reply = replies.shift();
    return typeof reply === "function" ? reply(request) : reply;
  });
  const store = configureStore({
    reducer: { [api.reducerPath]: api.reducer },
    middleware: (defaults) => defaults().concat(api.middleware),
  });
  t.after(() => store.dispatch(api.util.resetApiState()));
  return { calls, store, query: store.dispatch(api.endpoints.getCalendar.initiate()) };
}

test("calendar loads public diary metadata in order and shares the Posts tag", async (t) => {
  const { calls, query, store } = queryCalendar(
    t,
    Response.json(fullPage, { headers: { "X-WP-TotalPages": "2" } }),
    Response.json([oldest]),
  );
  assert.deepEqual(await query.unwrap(), [...fullPage, oldest]);
  assert.equal(calls.length, 2);
  for (const [index, request] of calls.entries()) {
    assert.equal(request.credentials, "omit");
    const url = new URL(request.url);
    assert.equal(url.pathname, "/wp-json/wp/v2/posts");
    assert.deepEqual(Object.fromEntries(url.searchParams), {
      categories: "2",
      orderby: "date",
      order: "desc",
      page: String(index + 1),
      per_page: "100",
      _fields: "id,date,title",
    });
  }
  const invalidated = api.util.selectInvalidatedBy(store.getState(), ["Posts"]);
  assert.equal(invalidated[0].endpointName, "getCalendar");
});

test("the total post count can end a full page without another request", async (t) => {
  const { calls, query } = queryCalendar(
    t,
    Response.json(fullPage, { headers: { "X-WP-Total": "100" } }),
  );
  assert.deepEqual(await query.unwrap(), fullPage);
  assert.equal(calls.length, 1);
});

test("without totals, a short page finishes the calendar and overlaps appear once", async (t) => {
  const { query } = queryCalendar(
    t,
    Response.json(fullPage),
    Response.json([fullPage.at(-1), oldest]),
  );
  assert.deepEqual(await query.unwrap(), [...fullPage, oldest]);
});

test("an exact multiple without totals may end with the WordPress page boundary", async (t) => {
  const { query } = queryCalendar(
    t,
    Response.json(fullPage),
    Response.json({ code: "rest_post_invalid_page_number" }, { status: 400 }),
  );
  assert.deepEqual(await query.unwrap(), fullPage);
});

test("a failed page rejects the whole query instead of caching an incomplete diary", async (t) => {
  const { query } = queryCalendar(
    t,
    Response.json(fullPage),
    Response.json({ code: "unavailable" }, { status: 503 }),
  );
  await assert.rejects(query.unwrap(), { status: 503 });
});

test("a server that repeats the same page cannot cause an endless loop", async (t) => {
  const { calls, query } = queryCalendar(t, Response.json(fullPage), Response.json(fullPage));
  await assert.rejects(query.unwrap(), { status: "CUSTOM_ERROR" });
  assert.equal(calls.length, 2);
});

test("cancelling the query aborts the in-flight request", async (t) => {
  let started;
  const pending = new Promise((resolve) => { started = resolve; });
  const { query, calls } = queryCalendar(t, ({ signal }) => {
    started(signal);
    return new Promise((_, reject) => {
      signal.addEventListener("abort", () => reject(signal.reason));
    });
  });
  const signal = await pending;
  query.abort();
  await assert.rejects(query.unwrap(), { name: "AbortError" });
  assert.equal(signal.aborted, true);
  assert.equal(calls.length, 1);
});
