import { Link } from "react-router-dom";
import { useSession } from "../../store/session";
import { canPublish } from "../../store/author";
import { adminUrl } from "../../links";
import HandArrow, { HandArrowUpRight } from "../Illustration/HandArrow";

export default function Profile() {
  const { user, logout } = useSession();
  return (
    <section className="al-author">
      <div className="al-sheet">
        <Link to="/articles" className="al-back">
          <HandArrow />К дневнику
        </Link>
        <h1>Мой дневник</h1>
        <p>В дневнике — {user.name}</p>
        {canPublish(user) && (
          <Link className="al-ink" to="/new-article">
            Новая запись
          </Link>
        )}
        <div className="al-author-actions">
          <a
            className="al-mini"
            href={adminUrl + "profile.php"}
            target="_blank"
            rel="noopener noreferrer"
          >
            Профиль WordPress <HandArrowUpRight />
          </a>
          <button className="al-mini" onClick={logout}>
            Выйти из дневника
          </button>
        </div>
      </div>
    </section>
  );
}
