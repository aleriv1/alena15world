import { useEffect, useRef } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import DOMPurify from "dompurify";
import HandArrow from "../Illustration/HandArrow";
import { canEdit, canPublish } from "../../store/author";
import { useSession } from "../../store/session";
import { useGetPostsQuery, useGetPostQuery } from "../../store/diaryApi";
import styles from "./Posts.module.scss";

const dateFormat = new Intl.DateTimeFormat("ru-RU", { dateStyle: "long" });

function positiveInt(value) {
  return /^[1-9]\d*$/.test(value) && Number.isSafeInteger(Number(value))
    ? Number(value)
    : null;
}

function pageSearch(page) {
  return page > 1 ? "?page=" + page : "";
}

function plainText(html) {
  return DOMPurify.sanitize(html || "", {
    ALLOWED_TAGS: [],
    RETURN_DOM_FRAGMENT: true,
  }).textContent.trim();
}

function PostDate({ date }) {
  if (!date || Number.isNaN(Date.parse(date))) return null;
  return (
    <time dateTime={date} className={styles.date}>
      {dateFormat.format(new Date(date))}
    </time>
  );
}

function LoadError({ retry }) {
  return (
    <p role="alert">
      Не удалось загрузить записи.{" "}
      <button type="button" className={styles.link} onClick={() => retry()}>
        Попробовать ещё раз
      </button>
    </p>
  );
}

export function PostList() {
  const { user } = useSession();
  const [params] = useSearchParams();
  const page = positiveInt(params.get("page")) || 1;
  const { currentData, error, refetch } = useGetPostsQuery(page);
  const missingPage =
    error?.data?.code === "rest_post_invalid_page_number" ||
    (page > 1 && currentData?.items.length === 0);

  return (
    <section className={styles.list} aria-labelledby="more-posts">
      <div className={styles.actions}>
        <h2 id="more-posts" className={styles.heading}>
          Другие записи
        </h2>
        {canPublish(user) && (
          <Link className={styles.link} to="/new-article">
            Новая запись
          </Link>
        )}
      </div>
      {missingPage ? (
        <p>
          Такой страницы нет.{" "}
          <Link className={styles.link} to="/articles">
            К первым записям
          </Link>
        </p>
      ) : error ? (
        <LoadError retry={refetch} />
      ) : !currentData ? (
        <p role="status">Листаю тетрадь…</p>
      ) : currentData.items.length === 0 ? (
        <p>Пока здесь чистые листы.</p>
      ) : (
        <>
          {currentData.items.map(({ id, date, title, excerpt, author }) => {
            const preview = plainText(excerpt?.rendered);
            return (
              <article key={id} className={styles.entry}>
                <div className={styles.actions}>
                  <PostDate date={date} />
                  {canEdit(user, author) && (
                    <Link
                      className={styles.link}
                      to={"/articles/" + id + "/edit" + pageSearch(page)}
                    >
                      Редактировать
                    </Link>
                  )}
                </div>
                <h3 className={styles.title}>
                  <Link
                    className={styles.link}
                    to={"/articles/" + id + pageSearch(page)}
                  >
                    {plainText(title?.rendered) || "Без названия"}
                  </Link>
                </h3>
                {preview && <p>{preview}</p>}
              </article>
            );
          })}
          {(page > 1 || currentData.hasMore) && (
            <nav className={styles.pages} aria-label="Страницы записей">
              {page > 1 && (
                <Link
                  className={styles.link}
                  to={"/articles" + pageSearch(page - 1)}
                >
                  <HandArrow />
                  Новее
                </Link>
              )}
              <span aria-current="page">Лист {page}</span>
              {currentData.hasMore && (
                <Link
                  className={styles.link}
                  to={"/articles" + pageSearch(page + 1)}
                >
                  Старше
                  <HandArrow forward />
                </Link>
              )}
            </nav>
          )}
        </>
      )}
    </section>
  );
}

function PostContent({ post }) {
  const container = useRef(null);

  useEffect(() => {
    const fragment = DOMPurify.sanitize(post.content?.rendered || "", {
      RETURN_DOM_FRAGMENT: true,
      USE_PROFILES: { html: true },
      FORBID_TAGS: ["style", "form", "input", "textarea", "button", "select"],
      FORBID_ATTR: ["style", "class"],
    });
    // WordPress sometimes uses relative permalinks and ?p=<id> instead of our hash routes.
    for (const link of fragment.querySelectorAll("a[href]")) {
      try {
        const url = new URL(
          link.getAttribute("href"),
          post.link || "https://cms.alena15world.ru/",
        );
        const id = positiveInt(url.searchParams.get("p"));
        if (
          id &&
          ["cms.alena15world.ru", "alena15world.ru"].includes(url.hostname)
        ) {
          link.href = "#/articles/" + id;
        } else if (
          ["https:", "http:", "mailto:", "tel:"].includes(url.protocol)
        ) {
          link.href = url.href;
        } else {
          link.removeAttribute("href");
        }
      } catch {
        link.removeAttribute("href");
      }
    }
    container.current.replaceChildren(fragment);
  }, [post]);

  return <div ref={container} className={styles.content} />;
}

export function PostDetail() {
  const { user } = useSession();
  const { slug } = useParams();
  const [params] = useSearchParams();
  const id = positiveInt(slug);
  const {
    currentData: post,
    error,
    refetch,
  } = useGetPostQuery(id, { skip: !id });
  const back = "/articles" + pageSearch(positiveInt(params.get("page")));

  return (
    <article className={styles.detail}>
      <div className={styles.actions}>
        <Link to={back} className={styles.link}>
          <HandArrow />К записям
        </Link>
        {post && canEdit(user, post.author) && (
          <Link
            className={styles.link}
            to={
              "/articles/" +
              id +
              "/edit" +
              pageSearch(positiveInt(params.get("page")))
            }
          >
            Редактировать
          </Link>
        )}
      </div>
      {!id || error?.status === 404 ? (
        <h1 className={styles.heading}>Запись не найдена</h1>
      ) : error ? (
        <LoadError retry={refetch} />
      ) : !post ? (
        <p role="status">Открываю запись…</p>
      ) : (
        <>
          <h1 className={styles.heading}>
            {plainText(post.title?.rendered) || "Без названия"}
          </h1>
          <PostDate date={post.date} />
          <PostContent post={post} />
        </>
      )}
    </article>
  );
}
