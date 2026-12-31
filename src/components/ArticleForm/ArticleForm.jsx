import { useState } from "react";
import { useForm } from "react-hook-form";
import { useDispatch } from "react-redux";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useSession } from "../../store/session";
import { savePost, sessionExpired } from "../../store/author";
import { api } from "../../store/diaryApi";
import HandArrow from "../Illustration/HandArrow";

const empty = { title: "", excerpt: "", content: "" };

export default function ArticleForm({ id = null, original = empty }) {
  const { token, logout } = useSession();
  const { search } = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [expired, setExpired] = useState(false);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting, isDirty, dirtyFields },
  } = useForm({ defaultValues: original });
  const back = id ? "/articles/" + id + search : "/articles";

  async function submit(data) {
    try {
      // Textareas normalize CRLF on input. Keep untouched WordPress fields byte-for-byte.
      const fields = id === null ? data : { ...original };
      if (id !== null) {
        for (const key of Object.keys(dirtyFields)) fields[key] = data[key];
      }
      const savedId = await savePost(token, id, fields, original);
      dispatch(api.util.invalidateTags(["Posts"]));
      navigate("/articles/" + savedId + search, { replace: true });
    } catch (error) {
      if (sessionExpired(error)) {
        setExpired(true);
        setError("root", {
          message:
            "Сеанс закончился. Скопируй изменения перед повторным входом.",
        });
      } else {
        setError("root", {
          message:
            error.status === 403
              ? "WordPress не разрешил сохранить эту запись."
              : "Нет подтверждения от WordPress. Проверь дневник перед повторной отправкой.",
        });
      }
    }
  }

  return (
    <section className="al-author">
      <div className="al-sheet al-editor">
        <Link to={back} className="al-back">
          <HandArrow />
          {id ? "К записи" : "К дневнику"}
        </Link>
        <h1>{id ? "Редактировать запись" : "Новая запись"}</h1>
        <form noValidate onSubmit={handleSubmit(submit)}>
          <label>
            Заголовок
            <input
              required
              aria-invalid={!!errors.title}
              {...register("title", {
                validate: (value) =>
                  Boolean(value.trim()) || "Напиши заголовок",
              })}
            />
            {errors.title && <span role="alert">{errors.title.message}</span>}
          </label>
          <label>
            Коротко <small>по желанию</small>
            <textarea rows={2} {...register("excerpt")} />
          </label>
          <label>
            Текст записи
            {/<[a-z!]/i.test(original.content) && (
              <small className="al-help">
                В тексте есть разметка WordPress. Сохрани теги, чтобы осталось
                оформление.
              </small>
            )}
            <textarea
              required
              rows={10}
              aria-invalid={!!errors.content}
              {...register("content", {
                validate: (value) =>
                  Boolean(value.trim()) || "Добавь текст записи",
              })}
            />
            {errors.content && (
              <span role="alert">{errors.content.message}</span>
            )}
          </label>
          {errors.root && <p role="alert">{errors.root.message}</p>}
          {expired ? (
            <button className="al-ink" type="button" onClick={logout}>
              Войти заново
            </button>
          ) : (
            <button
              className="al-ink"
              type="submit"
              disabled={isSubmitting || (id !== null && !isDirty)}
            >
              {isSubmitting
                ? "Сохраняю…"
                : id
                  ? "Сохранить изменения"
                  : "Опубликовать"}
            </button>
          )}
        </form>
      </div>
    </section>
  );
}
