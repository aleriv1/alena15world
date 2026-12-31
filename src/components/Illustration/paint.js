export function paint(canvas, scene, { dark, water, wish, lights }) {
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return;

  ctx.setTransform(2, 0, 0, 2, 0, 0);
  ctx.clearRect(0, 0, 465, 390);
  ctx.lineJoin = "round";
  ctx.lineCap = "round";

  // Повторяем те же неровности штрихов при каждой перерисовке.
  let seed = 9761;
  const rnd = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const jitter = (k = 1) => k * (rnd() - 0.5);
  const ink = "#473654",
    pink = "#ff93b9",
    butter = "#ffd364",
    blue = "#92c6eb",
    green = "#74bda2",
    leaf = "#53815b",
    edge = dark ? "#ead6ea" : ink,
    red = "#e75074",
    plum = dark ? "#f7b3d3" : "#98568a";
  function at(x, y, angle, fn, scale = 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.scale(scale, scale);
    fn();
    ctx.restore();
  }
  function trace(p, c, s = ink, w = 1.6) {
    if (c) {
      ctx.fillStyle = c;
      ctx.fill(p);
    }
    if (s) {
      ctx.save();
      ctx.strokeStyle = s;
      ctx.lineWidth = w;
      ctx.globalAlpha *= 0.92;
      ctx.stroke(p);
      ctx.translate(jitter(3), jitter(3));
      ctx.globalAlpha *= 0.36;
      ctx.lineWidth = w * 0.7;
      ctx.stroke(p);
      ctx.restore();
    }
  }
  function path(d, c, s, w) {
    trace(new Path2D(d), c, s, w);
  }
  function stroke(d, s, w = 1.65) {
    path(d, null, s, w);
  }
  function ellipse(x, y, a, b, c, s = ink, w = 1.5, ang = 0) {
    let p = new Path2D();
    p.ellipse(x, y, a, b, ang, 0, Math.PI * 2);
    trace(p, c, s, w);
  }
  function dot(x, y, a, c) {
    ellipse(x, y, a, a * (0.95 + rnd() * 0.12), c, null);
  }
  function rough(d, c, s = ink, dir = 0, w = 2) {
    let clip = new Path2D(d);
    trace(clip, c, s, w);
    ctx.save();
    ctx.clip(clip);
    ctx.translate(0, 0);
    ctx.rotate(dir);
    for (let i = -500; i < 650; i += 2 + rnd() * 2.2) {
      let start = -155 + rnd() * 180;
      ctx.strokeStyle = rnd() > 0.32 ? "#fff9e536" : "#503a581a";
      ctx.lineWidth = 0.4 + rnd() * 2.8;
      ctx.beginPath();
      ctx.moveTo(start, i + jitter(4));
      ctx.quadraticCurveTo(95, i + jitter(6), 630, i + jitter(6));
      ctx.stroke();
    }
    ctx.restore();
  }
  function spark(x, y, r, c = butter) {
    at(
      x,
      y,
      jitter(0.4),
      () =>
        path(
          "M0 -12Q1 -1 8 0Q1 1 0 12Q-1 1 -8 0Q-1 -1 0 -12Z",
          c,
          dark ? "#f8d3ad" : "#ae733c",
          1.25,
        ),
      r / 10,
    );
  }
  function heart(x, y, size, c) {
    at(
      x,
      y,
      jitter(0.8),
      () =>
        path(
          "M0 10C-2 6 -17 -2 -10 -9Q-4 -14 0 -5C4 -15 16 -9 11 -2Q9 3 0 10Z",
          c,
          "#ad4167",
          1.5,
        ),
      size / 12,
    );
  }
  function smile(x, y, k = 1) {
    at(
      x,
      y,
      -0.035,
      () => {
        ellipse(-26, 0, 3.2, 5.1, ink, null);
        ellipse(26, -2, 3.4, 5.3, ink, null);
        ellipse(-33, 8, 7.8, 4.2, "#ee789292", null);
        ellipse(34, 7, 8, 4.5, "#ee789292", null);
        stroke("M-10 6Q-2 20 10 5", ink, 2.1);
      },
      k,
    );
  }
  function flower(x, y, k, color, n = 7, a = 0, center = butter) {
    at(
      x,
      y,
      a,
      () => {
        for (let j = 0; j < n; j++) {
          const m = 1 + jitter(0.2),
            r = 15 + (9 - n) * 2;
          at(
            0,
            0,
            (Math.PI * 2 * j) / n + jitter(0.12),
            () => {
              const p =
                "M0 2C-" +
                r +
                " -7 -" +
                (r + 5) +
                " -30 -4 -36C" +
                (r - 2) +
                " -45 " +
                (r + 8) +
                " -16 3 2Z";
              path(p, color, ink, 1.56);
              stroke("M-6 -28Q-11 -18 -3 -12", "#ffffffa8", 2.4);
              stroke("M-2 -8Q-4 -13 -3 -19M1 -10L5 -17", "#64295259", 1.15);
              for (let i = 0; i < 6; i++)
                dot(jitter(14), -22 + jitter(12), 0.65, "#65385644");
            },
            m,
          );
        }
        ellipse(0, 0, 12, 11, center, ink, 1.6, -0.32);
        stroke("M-8 -3Q-6 -8 1 -8", "#fff5c3", 2);
        for (let j = 0; j < 7; j++)
          dot(jitter(14), jitter(12), 0.9, "#744626ad");
      },
      k,
    );
  }
  function foliage(x, y, r, k = 1, c = "#96c983") {
    at(
      x,
      y,
      r,
      () => {
        path("M0 0Q-12 -37 -65 -34Q-55 3 0 0Z", c, ink, 1.7);
        stroke(
          "M-1 -1Q-32 -19 -54 -29M-22 -13L-24 -23M-32 -18L-47 -14",
          leaf,
          1.4,
        );
        stroke("M-14 -14Q-34 -33 -52 -31", "#fff9cd7d", 2.5);
      },
      k,
    );
  }
  function ground() {
    for (let i = 0; i < 14; i++) {
      const y = 335 + jitter(12),
        x = 225 + jitter(40),
        d = 60 + rnd() * 80;
      stroke(
        "M" +
          (x - d) +
          " " +
          (y + 2) +
          " Q" +
          x +
          " " +
          (y - 3) +
          " " +
          (x + d) +
          " " +
          y,
        dark ? "#100c2547" : "#96557127",
        0.8 + 3 * rnd(),
      );
    }
  }
  function garden() {
    ground();
    const stems = [
      "M210 265Q189 205 119 144",
      "M234 276Q266 184 329 126",
      "M216 279Q240 191 233 92",
      "M230 274Q254 180 181 171",
      "M234 278Q207 189 154 74",
      "M213 273Q216 172 281 64",
      "M226 262Q274 190 288 175",
    ];
    for (const d of stems) {
      stroke(d, ink, 4.9);
      stroke(d, "#669366", 2.4);
    }
    stroke("M199 232Q141 191 95 206M256 234Q297 183 366 193", leaf, 2.6);
    foliage(174, 209, -0.4, 0.93);
    foliage(254, 209, 1.7, 0.84, green);
    foliage(176, 126, -0.13, 0.91, green);
    foliage(254, 150, 1.87, 0.88);
    foliage(270, 187, 2.49, 0.8, "#a9cf77");
    foliage(202, 189, 0.64, 0.78);
    foliage(148, 185, -0.74, 0.67);
    foliage(302, 172, 2.18, 0.72);
    foliage(221, 138, 0.44, 0.74, "#b3c975");
    foliage(328, 194, 2.9, 0.65);
    rough(
      "M154 214Q209 205 291 211L288 227Q284 231 280 232Q296 266 285 316Q281 335 240 334L170 330Q148 326 150 302L153 257Q153 241 166 232L155 229Z",
      "#b4ddd9",
      ink,
      -0.22,
      2.5,
    );
    path(
      "M155 275Q183 268 228 277T288 272Q290 330 271 327Q227 338 166 325Q149 324 155 275Z",
      "#7dc0c663",
      null,
    );
    stroke("M161 231Q211 235 285 228M154 218Q216 220 288 214", ink, 1.6);
    stroke(
      "M165 250Q159 265 161 289M162 295L161 302M178 322Q199 328 236 326",
      "#f7fff0d6",
      4.5,
    );
    stroke(
      "M212 235Q211 249 221 261M225 235L215 260M190 235L203 251M249 232L228 259",
      "#4e86675e",
      3.3,
    );
    smile(220, 280, 1.14);
    path(
      "M195 225Q214 214 210 203Q204 196 194 207Q187 194 181 206Q178 217 195 225Z",
      "#ef7596",
      ink,
      1.5,
    );
    stroke(
      "M152 221Q126 235 120 222C115 207 159 219 154 224Q129 246 119 247M153 223Q124 242 142 246Q151 248 153 223L160 255",
      "#b3486e",
      2,
    );
    flower(117, 143, 1.19, "#fffdf3", 9, 0.22);
    flower(155, 74, 0.92, pink, 6, 0.1, "#ffb94e");
    flower(281, 65, 0.82, "#d7adf7", 8, 0.2, "#ffde68");
    flower(329, 124, 0.95, "#f9c760", 7, 0.37, "#e98473");
    flower(232, 108, 1.47, pink, 6, 0.28);
    flower(182, 170, 0.74, "#ffc761", 8, -0.4);
    flower(289, 175, 0.8, "#fffdf3", 9, 0.03);
    flower(94, 206, 0.48, "#c4b8ff", 6, 0.1);
    flower(365, 191, 0.41, "#fe98af", 6, 0.15);
    heart(65, 84, 10, pink);
    spark(341, 57, 9);
    spark(45, 180, 9);
    spark(107, 291, 6);
    heart(310, 252, 7, pink);
    at(
      387,
      290,
      water ? -0.27 : 0.14,
      () => {
        stroke("M20 6Q51 -13 50 12Q49 29 24 31", ink, 8);
        stroke("M20 6Q51 -13 50 12Q49 29 24 31", blue, 4.5);
        path(
          "M-20 33L-67 -14L-58 -20L-18 9L-17 -2Q1 0 23 -4L28 38Q7 44 -25 39Z",
          blue,
          ink,
          2,
        );
        path("M-70 -8Q-76 -16 -58 -28L-54 -19L-65 -8Z", "#fbd163", ink, 1.8);
        path("M-17 1Q-6 -38 21 -3L15 -2Q-4 -27 -10 1Z", blue, ink, 1.7);
        stroke("M-15 12L-17 30", "#fff5e0", 3);
        heart(4, 20, 8, pink);
      },
      0.87,
    );
    if (water) {
      for (let i = 0; i < 7; i++)
        at(
          320 + jitter(22),
          299 + rnd() * 44,
          0.26,
          () => path("M0 -5Q-8 6 0 6Q6 6 0 -5Z", "#8cccf3", "#4687a7", 1.1),
          0.6,
        );
      for (let i = 0; i < water; i++) {
        const [x, y, c] = [
          [103, 323, "#ff91b6"],
          [64, 334, "#fffefa"],
          [312, 335, "#ffc25a"],
        ][i];
        stroke("M" + x + " " + y + "q-6 10 -7 20", leaf, 2);
        foliage(x - 3, y + 14, -0.07, 0.27);
        flower(x, y, 0.49, c, 6, 0.3);
      }
    } else
      stroke("M407 264Q429 228 401 220M410 218L400 219L406 229", plum, 1.5);
  }
  function cake() {
    ground();
    ellipse(231, 311, 172, 26, "#d7c6f7", ink, 2.4);
    ellipse(232, 306, 153, 19, "#fff7ec", ink);
    rough(
      "M101 191Q230 168 363 190L361 291C351 330 103 329 101 289Z",
      "#f8c679",
      ink,
      -0.25,
      2.4,
    );
    path(
      "M102 233C161 260 316 250 361 226L362 252C310 274 159 275 101 252Z",
      "#ff98b7",
      ink,
      1.9,
    );
    stroke("M102 261C151 288 311 277 361 262", "#ffeed3", 5);
    rough(
      "M96 186Q142 143 363 187C372 216 361 234 347 209Q334 193 329 220C327 247 308 245 306 225Q302 196 287 214C273 239 274 211 261 219Q243 227 247 246C240 269 223 249 228 232C225 209 207 231 191 225Q172 208 165 235C155 254 145 241 144 224Q137 201 127 218Q108 239 105 212Q92 210 96 186Z",
      "#ffb8cb",
      ink,
      0.22,
    );
    ellipse(230, 181, 135, 31, "#ffdde1", ink, 2, -0.01);
    for (let i = 0; i < 34; i++) {
      at(232 + jitter(212), 182 + jitter(39), rnd() * 4, () =>
        stroke("M-3 -1L4 2", [red, "#b67bc6", leaf, "#df8a3c"][i % 4], 2.7),
      );
    }
    for (let [x, y, a, c] of [
      [169, 174, -0.11, blue],
      [227, 184, 0.08, butter],
      [285, 175, 0.12, green],
    ]) {
      at(x, y, a, () => {
        path("M-8 0L-8 -68Q-3 -71 8 -68L7 1Q0 3 -8 0Z", c, ink, 1.9);
        for (let i = 1; i < 5; i++) lineCandle(i);
        function lineCandle(i) {
          stroke("M-6 " + (-i * 14 + 4) + "l12 -8", "#fff5d5", 4);
        }
        stroke("M0 -68L-1 -79", ink);
        if (!wish) {
          ellipse(1, -94, 32, 35, "#ffd97848", null);
          path(
            "M0 -76Q-23 -80 1 -117C-2 -99 28 -88 0 -76Z",
            "#ffb357",
            "#9c5547",
            1.8,
          );
          path("M0 -76Q-9 -81 1 -98Q11 -84 0 -76Z", "#fff498", null);
        } else stroke("M0 -80Q-17 -98 2 -109T4 -140", plum, 1.7);
      });
    }
    flower(112, 183, 0.76, "#fff8e4", 8, 0.2);
    flower(346, 182, 0.76, "#fffcee", 8, 0.15);
    flower(230, 215, 0.71, "#fff9e9", 8, -0.12);

    // По три маленьких цветка с каждой стороны улыбки.
    for (const [x, y, color, angle] of [
      [113, 287, pink, 0],
      [152, 297, "#fffdf3", 1],
      [191, 303, "#b2b5fe", 2],
      [269, 304, "#b2b5fe", 4],
      [308, 298, "#fffdf3", 5],
      [347, 288, pink, 6],
    ]) {
      flower(x, y, 0.37, color, 6, angle);
    }
    smile(230, 283, 0.65);
    for (let [x, y] of [
      [75, 111],
      [400, 220],
      [333, 66],
      [47, 256],
      [388, 137],
    ])
      spark(x, y, 9);
    for (let [x, y] of [
      [95, 64],
      [340, 116],
      [405, 63],
      [61, 198],
    ])
      heart(x, y, 8, pink);
    if (wish)
      for (let i = 0; i < 54; i++) {
        const x = 20 + rnd() * 421,
          y = 19 + rnd() * 265;
        if (x < 100 || x > 357 || y < 128)
          at(
            x,
            y,
            rnd() * 6,
            () =>
              path(
                "M0 0L6 0L7 13L0 12Z",
                [pink, green, blue, butter][i % 4],
                edge,
                0.65,
              ),
            0.74,
          );
      }
  }
  function tree() {
    for (let i = 0; i < 74; i++) {
      const x = 10 + rnd() * 441,
        y = 10 + rnd() * 333;
      dot(x, y, 1 + rnd() * 3, dark ? "#fcfaff9d" : "#fff");
    }
    ground();
    ellipse(235, 333, 178, 18, "#fffefd", "#9ebbd6", 1.3);
    path("M208 284H251L248 337L211 338Z", "#bb755c", ink, 2.5);
    const tiers = [
      "M235 118Q178 236 84 292Q115 306 138 299L122 314Q174 323 206 309Q229 332 254 312Q288 329 344 312L332 299L385 292Q288 228 235 118Z",
      "M224 97Q182 180 119 213L149 214L114 239Q138 244 166 232Q168 251 210 238Q237 257 265 236Q293 247 312 226L355 231Q272 174 224 97Z",
      "M226 46Q195 109 155 140L180 136L139 170Q171 170 183 161Q183 179 221 162Q250 181 267 159L309 159Q254 117 226 46Z",
    ];
    tiers.forEach((v, i) =>
      rough(v, ["#528f74", "#71ae86", "#93c492"][i], ink, 0.77, 2.3),
    );
    stroke(
      "M111 284L151 257M153 284L175 258M257 261L287 289M219 122L197 143M266 195L296 211M186 211L205 193",
      "#326654",
      1.9,
    );
    path(
      "M223 13L235 35L263 35L243 53L250 79L225 65L204 84L208 56L184 44L213 38Z",
      butter,
      "#975032",
      2.2,
    );
    smile(224, 45, 0.4);
    const strings = [
      [
        [193, 104],
        [206, 118],
        [224, 127],
        [243, 132],
        [266, 135],
      ],
      [
        [159, 179],
        [182, 189],
        [204, 197],
        [232, 200],
        [261, 197],
        [284, 190],
        [305, 182],
      ],
      [
        [130, 246],
        [157, 258],
        [179, 266],
        [205, 271],
        [236, 275],
        [269, 273],
        [298, 267],
        [324, 258],
        [345, 249],
      ],
    ];
    for (const row of strings) {
      stroke("M" + row.map((p) => p.join(" ")).join(" L"), "#45415a", 2);
      row.forEach(([x, y], j) => {
        const c = ["#ff739b", "#ffdd59", "#a4eafb", "#ffad61"][j % 4];
        if (lights) {
          const grad = ctx.createRadialGradient(x, y, 2, x, y, 23);
          grad.addColorStop(0, c);
          grad.addColorStop(1, c + "00");
          dot(x, y, 23, grad);
        }
        ellipse(x, y + 3, 4, 6, lights ? c : "#ede9df", ink, 1.2);
        if (lights) dot(x - 1, y + 3, 2.4, "#ffffe9");
      });
    }
    for (let [x, y, c] of [
      [188, 147, pink],
      [238, 99, "#fffdf1"],
      [276, 155, butter],
      [213, 221, "#fffdf9"],
      [277, 231, pink],
      [162, 283, butter],
      [317, 285, "#ffb0ca"],
      [240, 293, pink],
    ])
      flower(x, y, 0.49, c, 6, 0.1);
    for (let [x, y, c, a] of [
      [118, 331, "#eba1c5", -0.14],
      [324, 336, blue, 0.12],
      [373, 341, butter, -0.035],
    ]) {
      at(x, y, a, () => {
        path("M-27 0L-25 -45L29 -43L27 0Z", c, ink, 1.8);
        stroke("M0 -44V-1M-24 -25L28 -26", "#fff3cd", 5);
        stroke(
          "M1 -43Q-31 -66 -15 -67Q-7 -67 1 -43Q5 -67 16 -64Q23 -60 1 -43",
          "#b93d58",
          3,
        );
      });
    }
    for (let [x, y] of [
      [100, 134],
      [332, 81],
      [413, 186],
      [55, 265],
      [144, 65],
      [374, 234],
    ]) {
      at(
        x,
        y,
        jitter(0.5),
        () => {
          for (let i = 0; i < 6; i++)
            at(0, 0, (i * Math.PI) / 3, () =>
              stroke(
                "M0 0V-16M-4 -11L0 -7L4 -11",
                dark ? "#cadbff" : "#83a8c9",
                1.7,
              ),
            );
        },
        0.65 + rnd() * 0.56,
      );
    }
  }
  if (scene === "home") garden();
  else if (scene === "birthday") cake();
  else tree();

  // Добавляем зерно только на закрашенных участках.
  const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height),
    a = pixels.data;
  for (let i = 0; i < a.length; i += 4)
    if (a[i + 3]) {
      const n = jitter(23) + jitter(14);
      a[i] += n;
      a[i + 1] += n;
      a[i + 2] += n;
    }
  ctx.putImageData(pixels, 0, 0);
}
