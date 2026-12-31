import { Link } from "react-router-dom";
import { canPublish } from "../../store/author";
import { useSession } from "../../store/session";
import ArticleForm from "../ArticleForm/ArticleForm";

export default function CreateArticle() {
  const { user } = useSession();
  if (!canPublish(user))
    return (
      <div className="al-status">
        <p>У этой учётной записи нет права публиковать записи.</p>
        <Link className="al-mini" to="/articles">
          К дневнику
        </Link>
      </div>
    );
  return <ArticleForm />;
}
