import { useEffect, useRef, useState } from "react";
import {
  HashRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
} from "react-router-dom";
import Header from "./components/Header/Header";
import Footer from "./components/Footer/Footer";
import Landing from "./components/Landing/Landing";
import Notebook from "./components/Diary/Notebook";
import { PostDetail } from "./components/Diary/Posts";
import Postcard from "./components/Postcard/Postcard";
import { Symbols } from "./components/Illustration/Illustration";
import Meadow from "./components/Illustration/Meadow";
import SessionProvider from "./components/SignIn/SessionProvider";
import SignIn from "./components/SignIn/SignIn";
import Profile from "./components/Profile/Profile";
import CreateArticle from "./components/CreateArticle/CreateArticle";
import EditArticle from "./components/EditArticle/EditArticle";
import { useSession } from "./store/session";
import "./author.css";

function AuthorPage({ children }) {
  const { user, checking } = useSession();
  const { pathname, search } = useLocation();
  if (checking)
    return (
      <p className="al-status" role="status">
        Открываю дневник…
      </p>
    );
  if (!user)
    return (
      <Navigate to="/sign-in" state={{ from: pathname + search }} replace />
    );
  return children;
}

function initialTheme() {
  try {
    return localStorage.getItem("alena-theme") === "dark";
  } catch {
    return false;
  }
}

function World() {
  const [dark, setDark] = useState(initialTheme);
  const [water, setWater] = useState(0);
  const [wish, setWish] = useState(false);
  const [lights, setLights] = useState(false);
  const [flower, setFlower] = useState(false);
  const { pathname, search } = useLocation();
  const page = pathname.split("/")[1];
  const scene =
    { articles: "diary", birthday: "birthday", "new-year": "winter" }[page] ||
    "home";
  const main = useRef(null);

  useEffect(() => {
    const title =
      {
        "sign-in": "Вход",
        "new-article": "Новая запись",
        profile: "Профиль",
      }[page] ||
      {
        diary: "Дневник",
        birthday: "День рождения",
        winter: "Новый год",
      }[scene];
    document.title = title ? title + " · Мир Алены" : "Мир Алены";
    const list =
      search &&
      pathname === "/articles" &&
      document.getElementById("more-posts");
    if (list) list.scrollIntoView();
    else window.scrollTo(0, 0);
    main.current.focus({ preventScroll: true });
  }, [scene, page, pathname, search]);

  function toggleTheme() {
    setDark(!dark);
    try {
      localStorage.setItem("alena-theme", dark ? "light" : "dark");
    } catch {
      // The switch also works with browser storage disabled.
    }
  }

  return (
    <div id="alena-flowers">
      <div className="al-page" data-scene={scene} data-dark={dark}>
        <Symbols />
        <div className="al-wash" aria-hidden="true">
          <Meadow winter={scene === "winter"} landing={pathname === "/"} />
        </div>
        <Header dark={dark} toggleTheme={toggleTheme} />
        <main tabIndex={-1} ref={main}>
          <Routes>
            <Route
              path="/"
              element={
                <Landing
                  dark={dark}
                  water={water}
                  onWater={() => setWater((water + 1) % 4)}
                />
              }
            />
            <Route
              path="/articles"
              element={
                <Notebook flower={flower} onFlower={() => setFlower(!flower)} />
              }
            />
            <Route path="/articles/:slug" element={<PostDetail />} />
            <Route
              path="/birthday"
              element={
                <Postcard
                  scene="birthday"
                  dark={dark}
                  active={wish}
                  onToggle={() => setWish(!wish)}
                />
              }
            />
            <Route
              path="/new-year"
              element={
                <Postcard
                  scene="winter"
                  dark={dark}
                  active={lights}
                  onToggle={() => setLights(!lights)}
                />
              }
            />
            <Route path="/sign-in" element={<SignIn />} />
            <Route
              path="/profile"
              element={
                <AuthorPage>
                  <Profile />
                </AuthorPage>
              }
            />
            <Route
              path="/new-article"
              element={
                <AuthorPage>
                  <CreateArticle />
                </AuthorPage>
              }
            />
            <Route
              path="/articles/:slug/edit"
              element={
                <AuthorPage>
                  <EditArticle />
                </AuthorPage>
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
        <Footer key={pathname} />
      </div>
    </div>
  );
}

export default function App() {
  return (
    <HashRouter>
      <SessionProvider>
        <World />
      </SessionProvider>
    </HashRouter>
  );
}
