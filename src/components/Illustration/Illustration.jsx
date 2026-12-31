import { useLayoutEffect, useRef } from "react";
import { paint } from "./paint";

const labels = {
  home: "Букет в улыбающейся банке и маленькая лейка",
  birthday:
    "Собственноручно нарисованный торт с розовой глазурью, свечками и цветами",
  winter: "Пушистая ёлочка с цветами вместо шариков, звёздочкой и подарками",
};

export function Illustration({
  scene = "home",
  dark = false,
  water = 0,
  wish = false,
  lights = false,
}) {
  const canvasRef = useRef(null);

  useLayoutEffect(() => {
    paint(canvasRef.current, scene, { dark, water, wish, lights });
  }, [scene, dark, water, wish, lights]);

  return (
    <canvas
      ref={canvasRef}
      width={930}
      height={780}
      role="img"
      aria-label={labels[scene]}
    />
  );
}

export function Symbols() {
  return (
    <svg className="al-defs" width="0" height="0" aria-hidden="true">
      <defs>
        <g
          id="al-blossom"
          stroke="#a43c64"
          strokeWidth="1.55"
          strokeLinejoin="round"
        >
          <path
            d="M18 12C14 -2 31 -1 28 14C44 5 44 26 30 24C39 37 22 43 21 29C15 45 0 33 12 24C-4 26 1 7 18 12Z"
            fill="#ffb5ce"
          />
          <path
            d="M19 11L20 16M28 15L25 18M12 23L16 22M22 29L22 25"
            strokeLinecap="round"
            stroke="#e3789a"
          />
          <path
            d="M16 18C17 12 27 15 26 21C25 28 13 27 16 18Z"
            fill="#ffda59"
          />
        </g>
        <g
          id="al-cake"
          stroke="#774159"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="1.65"
        >
          <path d="M16 2q-7 9 0 9t0-9M26 3q-7 8-1 8t1-8" fill="#ffd45c" />
          <path d="M15 12V20M25 12v8" />
          <path d="M6 30L7 18Q20 14 33 18L34 31Z" fill="#f3bb76" />
          <path
            d="M6 23Q11 19 13 24T20 23T26 23T34 22L33 17Q21 13 7 17Z"
            fill="#ffa8c0"
          />
          <path d="M2 32Q18 34 38 31" />
        </g>
        <g
          id="al-tree"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="1.6"
        >
          <path d="M20 31v5" stroke="#8c5c37" strokeWidth="3" />
          <path
            d="M20 5L11 17H15L7 25 13 24 4 32Q18 34 35 31L26 23 32 24 24 16 29 16Z"
            stroke="#235e53"
            fill="#8fc8a0"
          />
          <path
            d="M20 1L22 4 26 4 23 7 24 11 20 9 16 11 17 7 14 4 18 4Z"
            stroke="#b57e30"
            fill="#ffcf4c"
          />
          <path d="M16 19l1 1m6 5 1 1" stroke="#dd4973" strokeWidth="4" />
        </g>
      </defs>
    </svg>
  );
}
