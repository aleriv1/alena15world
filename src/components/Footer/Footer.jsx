import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { adminUrl, email, webmailUrl } from "../../links";
import { useSession } from "../../store/session";
import { HandArrowUpRight } from "../Illustration/HandArrow";

function Curtain() {
  return (
    <svg
      width="24"
      height="22"
      viewBox="0 0 32 29"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.55"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <g transform="rotate(-4 16 15)">
        <path d="M1.8 3.6Q14 2.5 30.3 3.8" />
        <path
          fill="var(--pink)"
          fillOpacity=".28"
          d="M4 3.8Q3 10 5 16L3 25Q6 27 11 25Q11 20 8 16Q15 12 16 3.3Q18 12 24 16Q21 20 21 25Q26 27 29 24.8L27 16Q29 9 28 3.6Z"
        />
        <path d="M9 4Q9 10 6 14M23 4Q23 10 26 14M4 16.8L9 16M23 16L28 16.7" />
        <path d="M16 13Q16 17 20 17Q16 17 16 21Q16 17 12 17Q16 17 16 13" fill="#ffd367" strokeWidth="1" />
      </g>
    </svg>
  );
}

function FlowerLetter() {
  return (
    <svg
      width="31"
      height="29"
      viewBox="0 0 36 34"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.45"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <g transform="rotate(-6 17 20)">
        <path d="M3 14.5Q9 9 15 5.5Q16 4.7 18 6L30 15" fill="var(--tint)" />
        <path d="M7 18L6.5 9Q14 8.6 25.6 9.6L26 19L16 24Z" fill="var(--paper)" />
        <path d="M10 13Q14 12.5 18 13M11 16.5L16 16.3" strokeWidth="1.15" />
        <path d="M20 20Q25 16 26 10" />
        <path d="M23 16Q18 15 19.5 11Q23 11.6 23 16Z" fill="#a8d89c" strokeWidth="1" />
        <path
          d="M3 14.5Q10 19 16 22Q23 18.5 30 15L29.5 30Q17 29.5 3.5 30Z"
          fill="var(--tint)"
        />
        <path d="M4 29Q8 25 13 20.5M19.5 20.4Q25 24 29 29" strokeWidth="1.2" />
      </g>
      <path
        d="M26 5C25 0 31 1 30 5.5C35 3.5 35 10 30.5 9.5C34 13.5 28 16 27 11.5C24 16 20 11 24 8.8C19 7.7 22 2 26 5Z"
        fill="#ffb1c8"
        stroke="var(--ink)"
        strokeWidth="1.1"
      />
      <circle cx="27.3" cy="8" r="2" fill="#ffd367" stroke="var(--ink)" strokeWidth="1" />
    </svg>
  );
}

function Heart() {
  return (
    <svg
      className="al-heart"
      role="img"
      aria-label="любовью"
      width="1em"
      height="1em"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path
        d="M11 9C5 0 0 9 5 14L14 21C29 3 17 0 11 9Z"
        fill="currentColor"
        fillOpacity=".42"
        stroke="none"
      />
      <path d="M11.5 8C5-1-2 8 5 14Q8 17 14 21C16 16 23 10 21 5C19 1 14 2 11.5 8Z" strokeWidth="1.65" />
      <path d="M5 10L7 8M6.5 13L10 9.5M9 15L13 11" strokeWidth="1.15" />
    </svg>
  );
}

export default function Footer() {
  const { user } = useSession();
  const { pathname, search } = useLocation();
  const [panel, setPanel] = useState(null);
  const backstage = useRef(null);
  const trigger = useRef(null);
  const contacts = useRef(null);
  const open = panel === "contacts";
  const showingLinks = panel === "backstage";

  useEffect(() => {
    if (!showingLinks) return;
    function dismiss(event) {
      if (!backstage.current?.contains(event.target)) setPanel(null);
    }
    function closeOnEscape(event) {
      if (event.key === "Escape") {
        setPanel(null);
        trigger.current?.focus();
      }
    }
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("focusin", dismiss);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("focusin", dismiss);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [showingLinks]);

  function toggleContacts() {
    setPanel(open ? null : "contacts");
    if (!open)
      requestAnimationFrame(() =>
        contacts.current?.scrollIntoView({ block: "nearest" }),
      );
  }

  return (
    <footer>
      <span className="al-hand">
        Сделано с <Heart /> для Алены
      </span>
      <div className="al-links">
        <button
          aria-controls="contacts"
          aria-expanded={open}
          onClick={toggleContacts}
        >
          <span className="al-link-label">Контакты</span>
          <span aria-hidden="true">{open ? "−" : "+"}</span>
        </button>
        <div className="al-backstage" ref={backstage}>
          <button
            ref={trigger}
            aria-expanded={showingLinks}
            aria-controls="backstage-links"
            onClick={() => setPanel(showingLinks ? null : "backstage")}
          >
            <span className="al-link-label">За сценой</span>
            <Curtain />
          </button>
          <div
            id="backstage-links"
            className="al-backstage-links"
            hidden={!showingLinks}
          >
            <Link
              to={user ? "/profile" : "/sign-in"}
              state={{ from: pathname + search }}
              onClick={() => setPanel(null)}
            >
              {user ? "Мой дневник" : "Войти в дневник"}
            </Link>
            <a
              href={adminUrl}
              target="_blank"
              rel="noopener noreferrer"
              title="Открыть админку WordPress в новой вкладке"
              onClick={() => setPanel(null)}
            >
              Админка WordPress <HandArrowUpRight />
            </a>
            <svg
              width="100%"
              height="5"
              viewBox="0 0 160 5"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path
                d="M1 3Q36 1 77 2.6T159 2"
                fill="none"
                stroke="var(--pink)"
                strokeOpacity=".5"
                strokeWidth="1.3"
                strokeLinecap="round"
                strokeDasharray="5 5 3 4 6 5 4 4"
              />
            </svg>
            <a
              href={webmailUrl}
              target="_blank"
              rel="noopener noreferrer"
              title="Открыть почту в новой вкладке"
              onClick={() => setPanel(null)}
            >
              Войти в почту <FlowerLetter />
            </a>
          </div>
        </div>
      </div>
      <span className="al-hand">
        Лучший блог в Мире :) <small>(субъективно)</small>
      </span>
      <div id="contacts" ref={contacts} className="al-contacts" hidden={!open}>
        <span>🏙️ Город: лучший на Земле ✨</span>
        <span>📞 Тел.: надейтесь :)</span>
        <a href={"mailto:" + email}>
          <span aria-hidden="true">✉️</span>
          <span className="al-email">
            {email}
            <svg
              width="100%"
              height="6"
              viewBox="0 0 160 6"
              preserveAspectRatio="none"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M1 4.3Q32 1.4 78 2.3T159 1.4Q151 4.6 80 3.9Q42 3 1 4.3Z" />
              <path d="M15 5Q42 2.6 101 4.2Q45 3.6 15 5Z" opacity=".55" />
            </svg>
          </span>
        </a>
      </div>
    </footer>
  );
}
