import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { pageSize, useGetCalendarQuery } from "../../store/diaryApi";
import HandArrow, { HandArrowUpRight } from "../Illustration/HandArrow";
import { archiveMonths } from "./calendar";
import { pageSearch, plainText } from "./postText";
import styles from "./DiaryCalendar.module.scss";

const weekdays = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];
const monthName = new Intl.DateTimeFormat("ru-RU", { month: "long", timeZone: "UTC" });
const dayName = new Intl.DateTimeFormat("ru-RU", {
  day: "numeric", month: "long", timeZone: "UTC",
});

function CalendarSketch() {
  return (
    <svg width="48" height="48" viewBox="0 0 56 56" aria-hidden="true">
      <g transform="rotate(5 26 27)" stroke="#664666" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.6">
        <path d="M7 12L45 10L47 45Q31 48 7 47Z" fill="#ead4e4" />
        <path d="M6 10Q25 8 44 9L45 38L39 44Q21 45 5 44Z" fill="#fffcf2" />
        <path d="M6 19L6 10Q23 8 44 9L44.5 18Q24 17 6 19Z" fill="#ffb5ce" />
        <path d="M38 44L38 38L45 38" fill="#ffe2a6" />
        <path d="M14 13C10 2 19 0 18 9M33 12C30 1 39 1 37 8" fill="none" strokeWidth="2.2" />
        <path d="M12 25l3-.2M22 24h3M32 24l3 .2M12 31h3M22 30h3M32 30h3M12 37l3-.3M22 36h3" stroke="#96779d" strokeWidth="2.4" />
        <path d="M22 26C15 27 18 36 25 34C32 32 28 24 21 27" fill="none" stroke="#ce4574" />
      </g>
      <path d="M41 44Q30 46 28 39Q36 37 41 44M44 43Q43 33 51 31Q52 39 44 43" fill="#adce96" stroke="#536048" strokeWidth="1.25" />
      <use href="#al-blossom" transform="translate(30 31) scale(.6)" />
    </svg>
  );
}

function DateRing() {
  return (
    <svg className={styles.ring} viewBox="0 0 42 36" aria-hidden="true">
      <path d="M24 3C10 1 1 12 4 22C7 35 32 36 38 22C43 10 29 1 17 5" />
      <path d="M8 28Q19 37 33 27" strokeWidth=".85" />
    </svg>
  );
}

function CalendarPage() {
  const { data, error, refetch, isFetching } = useGetCalendarQuery();
  const months = useMemo(() => archiveMonths(data ?? [], pageSize), [data]);
  const [picked, setPicked] = useState(null);
  const index = Math.max(0, months.findIndex((month) => month.key === picked?.key));
  const month = months[index];

  if (!data && isFetching) return <p role="status">Листаю дневник…</p>;
  if (error) {
    return (
      <p role="alert">
        Не удалось загрузить календарь.{" "}
        <button type="button" className={styles.retry} onClick={() => refetch()}>
          Попробовать ещё раз
        </button>
      </p>
    );
  }
  if (!month) return <p role="status">В дневнике пока нет записей.</p>;

  const day = picked?.key === month.key && month.days.has(picked.day)
    ? picked.day : month.latest;
  const year = month.first.getUTCFullYear();
  const dateLabel = (n) => dayName.format(Date.UTC(year, month.first.getUTCMonth(), n));
  const select = (target, n) => setPicked({ key: target.key, day: n ?? target.latest });
  const older = months[index + 1];
  const newer = months[index - 1];

  return (
    <>
      <div className={styles.heading}>
        {months.length > 1 && (
          <button type="button" aria-label="Предыдущий месяц с записями"
            aria-disabled={!older} onClick={() => older && select(older)}>
            <HandArrow />
          </button>
        )}
        <h2 aria-live="polite">{monthName.format(month.first)} {year}</h2>
        {months.length > 1 && (
          <button type="button" aria-label="Следующий месяц с записями"
            aria-disabled={!newer} onClick={() => newer && select(newer)}>
            <HandArrow forward />
          </button>
        )}
      </div>
      <div className={styles.grid}>
        {weekdays.map((name) => <span className={styles.weekday} key={name}>{name}</span>)}
        {Array.from({ length: month.length }, (_, i) => {
          const n = i + 1;
          const position = i === 0 ? { gridColumnStart: month.offset + 1 } : undefined;
          if (!month.days.has(n)) {
            return <span key={n} style={position} aria-hidden="true">{n}</span>;
          }
          return (
            <button type="button" key={n} style={position}
              aria-label={dateLabel(n) + " " + year}
              aria-pressed={day === n}
              onClick={() => select(month, n)}>
              <DateRing />
              {n}
            </button>
          );
        })}
      </div>
      <div className={styles.entries} aria-live="polite" aria-atomic="true">
        <h3>
          <svg width="23" height="23" viewBox="0 0 42 42" aria-hidden="true">
            <use href="#al-blossom" />
          </svg>
          {dateLabel(day)}
        </h3>
        {month.days.get(day).map(({ id, title, page }) => (
          <Link key={id} to={"/articles/" + id + pageSearch(page)}>
            {plainText(title) || "Без названия"} <HandArrowUpRight />
          </Link>
        ))}
      </div>
    </>
  );
}

export default function DiaryCalendar() {
  const [open, setOpen] = useState(false);
  const root = useRef(null);
  const trigger = useRef(null);

  useEffect(() => {
    if (!open) return;
    function dismiss(event) {
      if (!root.current?.contains(event.target)) setOpen(false);
    }
    function onKey(event) {
      if (event.key === "Escape") {
        setOpen(false);
        trigger.current?.focus();
      }
    }
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("focusin", dismiss);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("focusin", dismiss);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className={styles.calendar} ref={root}>
      <button ref={trigger} className={styles.toggle} type="button"
        aria-expanded={open} aria-controls="diary-calendar"
        aria-label="Календарь записей" title="Календарь записей"
        onClick={() => setOpen(!open)}>
        <CalendarSketch />
      </button>
      <section id="diary-calendar" className={styles.paper} aria-label="Записи по датам" hidden={!open}>
        {open && <CalendarPage />}
      </section>
    </div>
  );
}
