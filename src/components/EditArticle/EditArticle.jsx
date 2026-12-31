import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { readOriginal, sessionExpired } from "../../store/author";
import { useSession } from "../../store/session";
import ArticleForm from "../ArticleForm/ArticleForm";

function Original({ id }) {
  const { token, logout } = useSession();
  const [fields, setFields] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    readOriginal(token, id, controller.signal)
      .then((result) => {
        if (!controller.signal.aborted) setFields(result);
      })
      .catch((err) => {
        if (!controller.signal.aborted) setError(err);
      });
    return () => controller.abort();
  }, [token, id]);

  if (error) {
    return (
      <div className="al-status">
        {sessionExpired(error) ? (
          <>
            <p>Нужно войти в дневник ещё раз.</p>
            <button className="al-mini" onClick={logout}>
              Войти заново
            </button>
          </>
        ) : (
          <p role="alert">
            {error.status === 403
              ? "WordPress не разрешил править эту запись."
              : error.status === 404
                ? "Запись не найдена."
                : "Не удалось открыть оригинал записи."}
          </p>
        )}
        <Link className="al-mini" to="/articles">
          К дневнику
        </Link>
      </div>
    );
  }
  if (!fields)
    return (
      <p className="al-status" role="status">
        Открываю запись…
      </p>
    );
  return <ArticleForm id={id} original={fields} />;
}

export default function EditArticle() {
  const { slug } = useParams();
  if (!/^[1-9]\d*$/.test(slug) || !Number.isSafeInteger(Number(slug)))
    return <p className="al-status">Запись не найдена.</p>;
  return <Original key={slug} id={Number(slug)} />;
}
