import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { cmsApi } from "../links.js";

const pageSize = 5;
const posts = "/wp/v2/posts";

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
          categories: 2,
          page,
          per_page: pageSize,
          _fields: "id,title,date,author,excerpt",
        },
        validateStatus: (res, body) => res.ok && Array.isArray(body),
      }),
      transformResponse: (items, { response }, page) => {
        const pages = Number(response.headers.get("X-WP-TotalPages"));
        const total = Number(response.headers.get("X-WP-Total"));
        const count = pages || Math.ceil(total / pageSize);
        return {
          items,
          hasMore: count ? page < count : items.length === pageSize,
        };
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

export const { useGetPostsQuery, useGetPostQuery } = api;
