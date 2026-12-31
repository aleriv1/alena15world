import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { cmsApi } from "../links.js";

export const pageSize = 5;
const calendarPageSize = 100;
const diaryCategory = 2;
const posts = "/wp/v2/posts";

function pageCount(response, size) {
  const pages = Number(response.headers.get("X-WP-TotalPages"));
  const total = Number(response.headers.get("X-WP-Total"));
  return pages || Math.ceil(total / size);
}

export const api = createApi({
  reducerPath: "api",
  tagTypes: ["Posts"],
  baseQuery: fetchBaseQuery({
    baseUrl: cmsApi,
    credentials: "omit",
    timeout: 12000,
  }),
  endpoints: (builder) => ({
    getPosts: builder.query({
      providesTags: ["Posts"],
      query: (page) => ({
        url: posts,
        params: {
          categories: diaryCategory,
          page,
          per_page: pageSize,
          _fields: "id,title,date,author,excerpt",
        },
        validateStatus: (res, body) => res.ok && Array.isArray(body),
      }),
      transformResponse: (items, { response }, page) => {
        const count = pageCount(response, pageSize);
        return {
          items,
          hasMore: count ? page < count : items.length === pageSize,
        };
      },
    }),
    getCalendar: builder.query({
      providesTags: ["Posts"],
      async queryFn(_arg, { signal }, _options, baseQuery) {
        const entries = new Map();
        let pages = 0;
        for (let page = 1; ; page++) {
          const { data, error, meta } = await baseQuery({
            url: posts,
            params: {
              categories: diaryCategory,
              orderby: "date",
              order: "desc",
              page,
              per_page: calendarPageSize,
              _fields: "id,date,title",
            },
            validateStatus: (res, body) =>
              res.ok && Array.isArray(body) && body.every((item) => item?.id > 0),
          });
          if (signal.aborted) {
            return { error: { status: "CUSTOM_ERROR", error: "Aborted" } };
          }
          if (error) {
            // Without totals, a full final page requires one extra WordPress request.
            if (
              !pages && page > 1 && error.status === 400 &&
              error.data?.code === "rest_post_invalid_page_number"
            ) break;
            return { error };
          }
          if (!data.length) break;
          const previousSize = entries.size;
          for (const post of data) entries.set(post.id, post);
          if (entries.size === previousSize) {
            return {
              error: { status: "CUSTOM_ERROR", error: "Repeated calendar page" },
            };
          }
          pages = pageCount(meta.response, calendarPageSize) || pages;
          if (pages ? page >= pages : data.length < calendarPageSize) break;
        }
        return { data: Array.from(entries.values()) };
      },
    }),
    getPost: builder.query({
      providesTags: (_result, _error, id) => [{ type: "Posts", id }],
      query: (id) => ({
        url: posts + "/" + id,
        params: { _fields: "id,title,date,author,content,link" },
        validateStatus: (res, body) => res.ok && body?.id === Number(id),
      }),
    }),
  }),
});

export const { useGetPostsQuery, useGetCalendarQuery, useGetPostQuery } = api;
