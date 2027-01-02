import { useId } from "react";

function Sprig({ prefix }) {
  return (
    <svg className="al-meadow al-meadow-right al-sprig" viewBox="0 0 180 184" aria-hidden="true">
      <g fill="none" stroke="#688767" strokeWidth="1.7" strokeLinecap="round">
        <path d="M142 193Q135 90 83 48M148 193Q125 121 43 114" />
        <path d="M141 184Q137 89 83 50M148 190Q128 128 46 115" strokeWidth=".8" opacity=".58" />
        <use href={`#${prefix}-leaf`} transform="translate(121 105) scale(-.82 .96) rotate(23)" />
        <use href={`#${prefix}-leaf`} transform="translate(128 130) rotate(9) scale(.86 .8)" />
        <use href={`#${prefix}-leaf`} transform="translate(98 131) rotate(-39) scale(.8)" />
        <use href={`#${prefix}-leaf`} transform="translate(139 160) scale(-.8 .72) rotate(-9)" />
      </g>
      <use href={`#${prefix}-daisy`} color="#fff9e8" transform="translate(82 47) rotate(17) scale(.88)" />
      <use href={`#${prefix}-daisy`} color="#c2bcf7" transform="translate(42 113) rotate(-20) scale(.54)" />
    </svg>
  );
}

export default function Meadow({ winter = false, landing = false }) {
  const prefix = `al-meadow-${useId()}`;
  const smallFlower = `#${prefix}-${winter ? "crystal" : "daisy"}`;

  return (
    <>
      <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
        <defs>
          <g
            id={`${prefix}-leaf`}
            stroke={winter ? "#6c8c9d" : "#607f62"}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.15"
          >
            <path d="M0 0 Q-8 -22 -39 -23 Q-26 -1 0 0Z" fill={winter ? "#cce2ea" : "#b9d499"} />
            <path d="M-1 -1Q-19 -15 -33 -20M-10 -7l-4 -9M-17 -12l-10 0" fill="none" />
            <path
              d="M-4 -4Q-17 -22 -39 -22"
              fill="none"
              opacity=".56"
              transform="translate(-.6 1.2)"
            />
          </g>
          <g id={`${prefix}-petal`} stroke={winter ? "#6d7196" : "#795069"} strokeLinejoin="round">
            <path
              d="M0 0C-12 -13 -14 -28 -5 -33Q1 -37 6 -30C13 -23 9 -15 0 0Z"
              fill="currentColor"
              strokeWidth="1.3"
            />
            <path
              d="M0 -4L-3 -18M2 -9L4 -16M-8 -29Q-3 -38 4 -33"
              opacity=".46"
              fill="none"
              strokeWidth=".95"
            />
            <path
              d="M-5 -24Q-6 -30 -1 -30"
              fill="none"
              stroke="white"
              opacity=".72"
              strokeWidth="2.6"
              strokeLinecap="round"
            />
          </g>
          <g id={`${prefix}-daisy`}>
            <use href={`#${prefix}-petal`} transform="rotate(-8)" />
            <use href={`#${prefix}-petal`} transform="rotate(39) scale(.94 1.12)" />
            <use href={`#${prefix}-petal`} transform="rotate(80) scale(1.05 .94)" />
            <use href={`#${prefix}-petal`} transform="rotate(125) scale(.93 .98)" />
            <use href={`#${prefix}-petal`} transform="rotate(171) scale(1.05 .91)" />
            <use href={`#${prefix}-petal`} transform="rotate(214) scale(.93 .98)" />
            <use href={`#${prefix}-petal`} transform="rotate(263) scale(1.03 .99)" />
            <use href={`#${prefix}-petal`} transform="rotate(307) scale(.94 1.04)" />
            <path
              d="M-10 -1C-11 -14 10 -14 11 -1C11 9 -2 14 -9 5Q-11 0 -10 -1Z"
              fill={winter ? "#dcd8ff" : "#ffd46a"}
              stroke={winter ? "#79749b" : "#815050"}
              strokeWidth="1.5"
            />
            <path
              d="M-7 -4q5 -7 11 -3"
              fill="none"
              stroke={winter ? "#fff" : "#fff3bc"}
              strokeWidth="2"
            />
            <path
              d="M-4 -2l.6 1M-1 5l.5 .5M5 -4v1M6 2l-1 1M0 -3v1"
              fill="none"
              stroke={winter ? "#8e83b3" : "#ad6b3b"}
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          </g>
          <g
            id={`${prefix}-stalks`}
            stroke={winter ? "#7598ae" : "#638c69"}
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
            strokeWidth="1.65"
          >
            <path
              d="M39 255Q85 121 51 59M63 253Q76 193 129 151M63 253Q80 222 124 220M36 259Q56 185 5 145M98 260Q134 201 189 209"
            />
            <path
              d="M36 249Q85 129 52 60M58 254Q80 185 133 153M90 264Q131 202 186 208"
              strokeWidth=".9"
              opacity=".6"
            />
            <use
              href={`#${prefix}-leaf`}
              transform="translate(63 126) rotate(-17) scale(1.25 .95)"
            />
            <use href={`#${prefix}-leaf`} transform="translate(61 160) scale(-1 1) rotate(25)" />
            <use href={`#${prefix}-leaf`} transform="translate(82 207) rotate(24) scale(.94)" />
            <use
              href={`#${prefix}-leaf`}
              transform="translate(99 184) scale(-.84 .78) rotate(-42)"
            />
            <use href={`#${prefix}-leaf`} transform="translate(33 198) rotate(8) scale(.76)" />
            <use href={`#${prefix}-leaf`} transform="translate(135 222) rotate(29) scale(.65)" />
            <path
              d="M121 220q18 -10 19 1q-11 9 -19 -1Z"
              fill={winter ? "#d9d4fc" : "#f3b4ba"}
              stroke={winter ? "#9488be" : "#a56d7e"}
            />
          </g>
          <g
            id={`${prefix}-blades`}
            stroke={winter ? "#7f9cb4" : "#6b926b"}
            strokeWidth="1.65"
            fill="none"
            strokeLinecap="round"
          >
            <path
              d="M196 268Q177 147 133 94M210 257Q230 173 208 150M182 257Q162 212 112 185M177 250Q135 193 57 225M173 253Q177 193 102 140"
            />
            <path
              d="M196 264Q175 141 134 99M180 258Q159 210 113 184M172 250Q180 194 104 144"
              opacity=".5"
              strokeWidth=".85"
            />
            <use
              href={`#${prefix}-leaf`}
              transform="translate(173 175) scale(-.9 1.14) rotate(29)"
            />
            <use
              href={`#${prefix}-leaf`}
              transform="translate(184 214) scale(-.72 .79) rotate(3)"
            />
            <use href={`#${prefix}-leaf`} transform="translate(156 193) rotate(4) scale(.91)" />
            <use href={`#${prefix}-leaf`} transform="translate(145 210) rotate(-35) scale(.85)" />
            <use href={`#${prefix}-leaf`} transform="translate(203 239) scale(-1.3 1) rotate(12)" />
            <use href={`#${prefix}-leaf`} transform="translate(110 217) scale(.75)" />
            <path
              d="M104 147Q82 145 87 129Q102 129 104 147Z"
              fill={winter ? "#cae9ff" : "#ffc48e"}
              stroke={winter ? "#7e99b2" : "#b37c6b"}
            />
          </g>
          {winter && (
            <g
              id={`${prefix}-crystal`}
              fill="none"
              stroke="#799dca"
              strokeWidth="3.5"
              strokeLinecap="round"
            >
              {[0, 60, 120].map((angle) => (
                <path
                  key={angle}
                  transform={`rotate(${angle})`}
                  d="M0 -32V32M-9 -26L0 -17L9 -26M-9 26L0 17L9 26"
                />
              ))}
              <circle r="6" fill="#f3fbff" />
            </g>
          )}
        </defs>
      </svg>
      <svg className="al-meadow" viewBox="0 0 228 253" aria-hidden="true">
        <use href={`#${prefix}-stalks`} />
        <use
          href={`#${prefix}-daisy`}
          color={winter ? "#fafdff" : "#fffbec"}
          transform="translate(49 56) rotate(-23) scale(1.05)"
        />
        <use
          href={`#${prefix}-daisy`}
          color={winter ? "#bedffd" : "#ffb6c8"}
          transform="translate(132 150) rotate(21) scale(.65)"
        />
        <use
          href={smallFlower}
          color="#fff4e7"
          transform="translate(188 209) rotate(33) scale(.39)"
        />
      </svg>
      {landing ? (
        <Sprig prefix={prefix} />
      ) : (
        <svg className="al-meadow al-meadow-right" viewBox="0 0 230 253" aria-hidden="true">
          <use href={`#${prefix}-blades`} />
          <use
            href={`#${prefix}-daisy`}
            color={winter ? "#fbfdff" : "#fffbed"}
            transform="translate(132 95) rotate(15) scale(.96)"
          />
          <use
            href={`#${prefix}-daisy`}
            color={winter ? "#ded9ff" : "#ffb5c3"}
            transform="translate(211 152) rotate(-21) scale(.69)"
          />
          <use
            href={`#${prefix}-daisy`}
            color={winter ? "#b9dfff" : "#b9b8ef"}
            transform="translate(110 185) rotate(-44) scale(.45)"
          />
          <use
            href={smallFlower}
            color="#fffcf1"
            transform="translate(57 224) rotate(-13) scale(.39)"
          />
        </svg>
      )}
    </>
  );
}
