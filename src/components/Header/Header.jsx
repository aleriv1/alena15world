import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { useSession } from "../../store/session";

function ProfileLink({ user }) {
  const [unavailable, setUnavailable] = useState(false);
  const photo = user.avatar_urls?.[96] || user.avatar_urls?.[48];
  return (
    <NavLink
      className="al-avatar"
      to="/profile"
      aria-label="Профиль"
      title="Мой дневник"
    >
      {photo && !unavailable ? (
        <img
          src={photo}
          alt=""
          width="34"
          height="34"
          referrerPolicy="no-referrer"
          onError={() => setUnavailable(true)}
        />
      ) : (
        <span aria-hidden="true">{user.name?.trim().charAt(0) || "А"}</span>
      )}
      <svg viewBox="0 0 42 46" aria-hidden="true">
        <use href="#al-blossom" />
      </svg>
    </NavLink>
  );
}

export default function Header({ dark, toggleTheme }) {
  const { user } = useSession();
  return (
    <header>
      <Link className="al-logo" to="/" aria-label="Alena World, на главную">
        <span>
          Alena<span>World</span>
        </span>
        <svg viewBox="0 0 42 46" aria-hidden="true">
          <use href="#al-blossom" />
        </svg>
      </Link>
      <nav aria-label="Страницы">
        <NavLink to="/articles">Дневник</NavLink>
        <NavLink to="/birthday">
          <svg viewBox="0 0 40 39" aria-hidden="true">
            <use href="#al-cake" />
          </svg>
          День рождения
        </NavLink>
        <NavLink to="/new-year">
          <svg viewBox="0 0 40 39" aria-hidden="true">
            <use href="#al-tree" />
          </svg>
          Новый год
        </NavLink>
      </nav>
      {user && <ProfileLink key={user.id} user={user} />}
      <button
        className="al-mode"
        onClick={toggleTheme}
        aria-pressed={dark}
        aria-label="Тёмная тема"
        title={dark ? "Включить светлую тему" : "Включить тёмную тему"}
      >
        <svg
          viewBox="0 0 32 32"
          width="26"
          height="26"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path
            className="al-moon"
            d="M25 21C16 26 6 14 14 5C3 6 0 22 12 26Q22 30 25 21ZM22 4Q22 10 17 10Q22 10 22 15Q22 10 27 10Q22 10 22 4"
          />
          <g className="al-sun">
            <circle cx="16" cy="16" r="7" fill="#ffd367" />
            <path d="M16 2v3M16 27v3M2 16h3M27 16h3M6 6l2 2M24 24l2 2M6 26l2-2M24 8l2-2" />
          </g>
        </svg>
      </button>
    </header>
  );
}
