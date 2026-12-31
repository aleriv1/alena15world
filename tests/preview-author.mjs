// Isolated UI rehearsal. No proxy, no WordPress server, no persistence.
import { createServer } from "vite";
import react from "@vitejs/plugin-react-swc";
import { devFiles } from "../vite.config.js";

const user = {
  id: 7,
  name: "Тестовый автор",
  capabilities: { publish_posts: true, edit_published_posts: true },
};
const posts = [
  { id: 88, title: "Тестовая запись", content: "<p>Два цветочка.</p>", excerpt: "" },
];

function view(post) {
  const entry = { id: post.id, author: user.id, date: "2024-01-22T11:00:00" };
  for (const key of ["title", "content", "excerpt"]) {
    entry[key] = { raw: post[key], rendered: post[key] };
  }
  return entry;
}

async function reply(req, res) {
  function send(data, status = 200) {
    res.writeHead(status, { "Content-Type": "application/json" });
    res.end(JSON.stringify(data));
  }
  const url = new URL(req.url, "http://127.0.0.1");
  const path = url.pathname;
  const writing = req.method === "POST";
  let text = "";
  req.setEncoding("utf8");
  for await (const chunk of req) text += chunk;
  const body = text ? JSON.parse(text) : {};
  if (path === "/jwt-auth/v1/token" && writing) {
    if (body.username === "author@example.test" && body.password === "demo")
      return send({ token: "local-test" });
    return send({}, 403);
  }
  const privateRoute = writing || path === "/wp/v2/users/me" || url.searchParams.get("context") === "edit";
  if (privateRoute && req.headers.authorization !== "Bearer local-test")
    return send({}, 401);
  if (path === "/wp/v2/users/me") return send(user);
  if (path === "/wp/v2/posts") {
    if (!writing) return send(posts.map(view));
    const post = { ...body, id: 88 + posts.length };
    posts.unshift(post);
    return send(view(post), 201);
  }
  const post = posts.find(item => path === "/wp/v2/posts/" + item.id);
  if (!post) return send({}, 404);
  if (writing) Object.assign(post, body);
  send(view(post));
}

const server = await createServer({
  configFile: false,
  server: {
    host: "127.0.0.1",
    fs: devFiles,
    port: 5194,
    strictPort: true,
    open: false,
    headers: {
      "Content-Security-Policy": "connect-src 'self' ws://127.0.0.1:5194",
    },
  },
  plugins: [
    react(),
    {
      name: "local-diary-test",
      enforce: "pre",
      load(id) {
        if (id.endsWith("/src/links.js"))
          return 'export const cmsApi = "/mock-cms", adminUrl = "#/", webmailUrl = "#/", email = "author@example.test";';
      },
      transformIndexHtml(html) {
        return html.replace("<body>", "<body><aside>Локальный тест · author@example.test · demo</aside>");
      },
      configureServer(server) {
        server.middlewares.use("/mock-cms", (req, res, next) => reply(req, res).catch(next));
      },
    },
  ],
});
await server.listen();
server.printUrls();
