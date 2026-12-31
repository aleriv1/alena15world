import { Link } from "react-router-dom";
import HandArrow from "../Illustration/HandArrow";
import { Illustration } from "../Illustration/Illustration";

const cards = {
  birthday: {
    title: "С днём рождения,",
    note: "Пусть этот день будет таким же прекрасным, как ты.",
    aside:
      "А цветочки я тут по всему сайту рассадил. Одного букета мне показалось мало\u00a0:)",
    action: ["Задуть свечи", "Зажечь ещё раз"],
    hint: ["сначала загадай желание!", "всё, теперь молчок :)"],
    sign: "Счастья, вдохновения и много поводов для улыбки!",
  },
  winter: {
    title: "С Новым годом,",
    note: "Пусть в новом году будет побольше дней, которые захочется обвести в календаре сердечком.",
    aside: "Первое января я бы уже обвёл. Можно спать до обеда\u00a0:)",
    action: ["Зажечь гирлянду", "Погасить огоньки"],
    hint: ["да, на ёлке тоже цветы :)", "ну вот, теперь праздник!"],
    sign: "Снег идёт. Можно ещё пять минуточек?",
  },
};

export default function Postcard({ scene, dark, active, onToggle }) {
  const card = cards[scene];
  return (
    <section className="al-card" aria-label="Открытка">
      <div className="al-scene">
        <div className="al-text">
          <h1>
            {card.title}
            <br />
            <span>Алена!</span>
          </h1>
          <p>{card.note}</p>
          <p>{card.aside}</p>
          <button className="al-ink" onClick={onToggle}>
            {card.action[Number(active)]}
          </button>
        </div>
        <div className="al-picture">
          <Illustration
            dark={dark}
            scene={scene}
            wish={scene === "birthday" && active}
            lights={scene === "winter" && active}
          />
          <span className="al-hand al-scribble" aria-live="polite">
            {card.hint[Number(active)]}
          </span>
        </div>
      </div>
      <div className="al-sign">
        <span className="al-hand">{card.sign}</span>
        <Link to="/">
          <HandArrow />
          На главную
        </Link>
      </div>
    </section>
  );
}
