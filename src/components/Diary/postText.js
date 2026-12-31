import DOMPurify from "dompurify";

export function plainText(html) {
  return DOMPurify.sanitize(html || "", {
    ALLOWED_TAGS: [],
    RETURN_DOM_FRAGMENT: true,
  }).textContent.trim();
}

export function pageSearch(page) {
  return page > 1 ? "?page=" + page : "";
}
