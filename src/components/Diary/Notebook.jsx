import { useState, useRef } from "react";
import { Link } from "react-router-dom";
import HandArrow, { HandArrowUpRight } from "../Illustration/HandArrow";
import { PostList } from "./Posts";
import sketch from "../../assets/tram-trolley.png";

export default function Notebook({ flower, onFlower }) {
  const [unfolded, setUnfolded] = useState(false);
  const [large, setLarge] = useState(false);
  const photo = useRef(null);
  const close = useRef(null);

  function showOriginal(open) {
    setUnfolded(open);
    const target = open ? close : photo;
    requestAnimationFrame(() => target.current?.focus());
  }
  return (
    <section className="al-diary" aria-label="Дневник">
      <div className="al-tools">
        <Link to="/">
          <HandArrow />
          На главную
        </Link>
        <span className="al-hand">Дневник</span>
        <button
          className="al-font"
          style={{ visibility: unfolded ? "hidden" : "visible" }}
          aria-pressed={large}
          onClick={() => setLarge(!large)}
          aria-label="Крупный текст"
        >
          Аа
        </button>
      </div>
      <article className="al-paper" hidden={unfolded}>
        <div className="al-writing" data-big={large}>
          <h1>
            Про цветочки <br />
            на рожках
          </h1>
          <p>Вот два рисунка. И оба мне дороги.</p>
          <p>
            Но каждый раз, когда я смотрю на троллейбус, первым делом замечаю
            эти два цветочка.
          </p>
          <p>А трамваю, между прочим, тоже бы пошло.</p>
          <button
            className="al-hand al-add"
            aria-pressed={flower}
            onClick={onFlower}
          >
            {flower ? "Пусть будет как было :)" : "Дорисовать трамваю? 🌸"}
          </button>
        </div>
        <button
          className="al-photo"
          ref={photo}
          onClick={() => showOriginal(true)}
          aria-label="Развернуть исходный рисунок"
        >
          <span className="al-crop">
            <img
              src={sketch}
              className="al-sample"
              alt="Трамвай и троллейбус"
            />
            {flower && (
              <svg className="al-bloom" viewBox="0 0 40 42" aria-hidden="true">
                <use href="#al-blossom" />
              </svg>
            )}
          </span>
          <span className="al-hand">
            развернуть листок <HandArrowUpRight />
          </span>
        </button>
      </article>
      <div className="al-original" hidden={!unfolded}>
        <button
          className="al-close"
          ref={close}
          onClick={() => showOriginal(false)}
          aria-label="Свернуть листок"
        >
          <img
            src={sketch}
            id="al-source"
            alt="Весь карандашный рисунок. Слева зелёный трамвай, справа троллейбус с двумя розовыми цветочками на рожках"
          />
          <span className="al-hand">Свернуть листок ↑</span>
        </button>
      </div>
      <PostList />
    </section>
  );
}
