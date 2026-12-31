import { Link } from "react-router-dom";
import { HandArrowUpRight } from "../Illustration/HandArrow";
import { Illustration } from "../Illustration/Illustration";
import sketch from "../../assets/tram-trolley.png";

const hints = ["полить?", "ещё каплю?", "и ещё?", "спасибо :)"];

export default function Landing({ dark, water, onWater }) {
  return (
    <section className="al-front" aria-label="Главная">
      <div className="al-scene">
        <div className="al-text">
          <h1>
            Привет, <span>Алена!</span>
          </h1>
          <p>
            Здесь можно писать о чём угодно.
            <br />А можно просто зайти
            <br className="al-break" /> и полить цветочки&nbsp;:)
          </p>
          <Link className="al-ink" to="/articles">
            Открыть дневник{" "}
            <svg
              width="35"
              height="19"
              viewBox="0 0 38 20"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M2 11Q16 8 34 10M24 2L35 10 25 17" />
            </svg>
          </Link>
        </div>
        <div className="al-picture">
          <button
            className="al-drawing"
            onClick={onWater}
            aria-label={water === 3 ? "Начать полив заново" : "Полить цветочки"}
          >
            <Illustration dark={dark} water={water} />
            <span className="al-hand al-hint" aria-live="polite">
              {hints[water]}
            </span>
          </button>
        </div>
      </div>
      <Link
        className="al-post"
        to="/articles"
        aria-label="Открыть запись про цветочки на рожках"
      >
        <span className="al-cutout">
          <span className="al-detail">
            <img
              src={sketch}
              className="al-sample"
              alt="Рисунок троллейбуса с цветами"
            />
          </span>
        </span>
        <span className="al-note">
          <span className="al-hand al-label">
            Из дневника <HandArrowUpRight />
          </span>
          <strong>Про цветочки на рожках</strong>
          <span>А трамваю, между прочим, тоже бы пошло.</span>
        </span>
        <span className="al-hand al-open">
          читать <HandArrowUpRight />
        </span>
      </Link>
    </section>
  );
}
