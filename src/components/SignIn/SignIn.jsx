import { useState } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { useForm } from "react-hook-form";
import { useSession } from "../../store/session";
import HandArrow from "../Illustration/HandArrow";

export default function SignIn() {
  const { user, checking, login } = useSession();
  const { state } = useLocation();
  const [visible, setVisible] = useState(false);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm();
  const from = state?.from;
  const destination =
    /^\/(?:profile|new-article|articles(?:\/[1-9]\d*(?:\/edit)?)?)(?:\?page=[1-9]\d*)?$/.test(
      from,
    )
      ? from
      : "/articles";

  if (checking)
    return (
      <p className="al-status" role="status">
        Открываю дневник…
      </p>
    );
  if (user) return <Navigate to={destination} replace />;

  async function submit({ email, password }) {
    try {
      await login(email, password);
    } catch (error) {
      const denied = [400, 401, 403].includes(error.status);
      setError("root", {
        message: denied
          ? "Войти не получилось. Проверь почту и пароль от WordPress."
          : "WordPress не ответил. Попробуй ещё раз.",
      });
    }
  }

  return (
    <section className="al-author">
      <div className="al-sheet">
        <Link className="al-back" to="/articles">
          <HandArrow />К дневнику
        </Link>
        <h1>
          Вход в дневник{" "}
          <svg width="37" height="42" viewBox="0 0 42 46" aria-hidden="true">
            <use href="#al-blossom" />
          </svg>
        </h1>
        <p>Почта и пароль от WordPress</p>
        <form onSubmit={handleSubmit(submit)} noValidate>
          <label>
            Электронная почта
            <input
              type="email"
              autoComplete="username"
              required
              aria-invalid={!!errors.email}
              {...register("email", {
                required: "Укажи почту",
                validate: (value) =>
                  /^\S+@[^\s@]+\.[^\s@]+$/.test(value.trim()) ||
                  "Проверь адрес почты",
              })}
            />
            {errors.email && <span role="alert">{errors.email.message}</span>}
          </label>
          <div className="al-password">
            <label htmlFor="author-password">Пароль</label>
            <button
              type="button"
              className="al-mini"
              aria-controls="author-password"
              onClick={() => setVisible(!visible)}
            >
              {visible ? "Скрыть пароль" : "Показать пароль"}
            </button>
          </div>
          <input
            id="author-password"
            type={visible ? "text" : "password"}
            autoComplete="current-password"
            required
            aria-invalid={!!errors.password}
            {...register("password", { required: "Введи пароль" })}
          />
          {errors.password && (
            <span role="alert">{errors.password.message}</span>
          )}
          {errors.root && <p role="alert">{errors.root.message}</p>}
          <button type="submit" className="al-ink" disabled={isSubmitting}>
            {isSubmitting ? "Открываю…" : "Войти"}
          </button>
        </form>
      </div>
    </section>
  );
}
