(() => {
  const cats = Array.isArray(window.CATS) ? window.CATS : [];

  const wall = document.getElementById("wall");
  const countEl = document.getElementById("count");
  const emptyEl = document.getElementById("empty");
  const lightbox = document.getElementById("lightbox");
  const lbImg = document.getElementById("lb-img");
  const lbCaption = document.getElementById("lb-caption");
  const prevBtn = lightbox.querySelector("[data-prev]");
  const nextBtn = lightbox.querySelector("[data-next]");
  const closeBtn = lightbox.querySelector("[data-close]");

  const pad3 = (n) => String(n).padStart(3, "0");
  const displayName = (cat) => (cat.name ? cat.name : "");

  // Паспарту тонируется приглушённым цветом фотографии.
  const BASE = [18, 16, 13];
  const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
  const rgb = (c) => `rgb(${c.join(",")})`;

  function tintMat(img, frame) {
    const size = 24;
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    try {
      ctx.drawImage(img, 0, 0, size, size);
      const data = ctx.getImageData(0, 0, size, size).data;
      let r = 0, g = 0, b = 0, n = 0;
      for (let i = 0; i < data.length; i += 4) {
        if (data[i + 3] < 128) continue; // прозрачные пиксели не учитываем
        r += data[i];
        g += data[i + 1];
        b += data[i + 2];
        n++;
      }
      if (!n) return;
      const avg = [r / n, g / n, b / n];
      frame.style.setProperty("--mat-hi", rgb(mix(avg, BASE, 0.70)));
      frame.style.setProperty("--mat-lo", rgb(mix(avg, BASE, 0.55)));
    } catch {
      // canvas недоступен (например, CORS) — остаётся бумажный фон
    }
  }

  function plural(n, forms) {
    const n10 = n % 10;
    const n100 = n % 100;
    if (n10 === 1 && n100 !== 11) return forms[0];
    if (n10 >= 2 && n10 <= 4 && (n100 < 12 || n100 > 14)) return forms[1];
    return forms[2];
  }

  countEl.textContent =
    `${String(cats.length).padStart(2, "0")} ` +
    plural(cats.length, ["экземпляр", "экземпляра", "экземпляров"]);

  wall.dataset.count = cats.length;

  if (!cats.length) {
    emptyEl.hidden = false;
    return;
  }

  // Амбиентная подложка в hero: размытый последний экспонат.
  const wash = document.getElementById("hero-wash");
  if (wash) {
    wash.style.backgroundImage = `url("${cats[cats.length - 1].file}")`;
  }

  let current = 0;

  cats.forEach((cat, i) => {
    const plate = document.createElement("button");
    plate.type = "button";
    plate.className = "plate";
    plate.setAttribute(
      "aria-label",
      cat.name ? `Открыть: ${cat.name}` : `Открыть экспонат № ${pad3(cat.id)}`
    );

    const frame = document.createElement("span");
    frame.className = "frame";

    const mat = document.createElement("span");
    mat.className = "mat";

    const img = document.createElement("img");
    img.className = "img-base";
    img.src = cat.file;
    img.alt = cat.name ? `Кот по имени ${cat.name}` : "Безымянный кот";
    img.loading = "lazy";
    if (cat.w && cat.h) {
      img.width = cat.w;
      img.height = cat.h;
    }

    // Копия для размытия по краям при наведении.
    const edge = document.createElement("img");
    edge.className = "img-edge";
    edge.src = cat.file;
    edge.alt = "";
    edge.loading = "lazy";
    edge.setAttribute("aria-hidden", "true");

    mat.append(img, edge);
    frame.append(mat);

    if (img.complete) tintMat(img, frame);
    else img.addEventListener("load", () => tintMat(img, frame), { once: true });

    const caption = document.createElement("span");
    caption.className = "plate-caption";

    if (cat.name) {
      const name = document.createElement("span");
      name.className = "plate-name";
      name.textContent = cat.name;
      caption.append(name);
    }

    const no = document.createElement("span");
    no.className = "plate-no";
    no.textContent = `№ ${pad3(cat.id)}`;

    caption.append(no);
    plate.append(frame, caption);
    plate.addEventListener("click", () => open(i));
    wall.append(plate);
  });

  // Появление плиток при прокрутке.
  const plates = wall.querySelectorAll(".plate");
  if (
    !("IntersectionObserver" in window) ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    plates.forEach((p) => p.classList.add("is-visible"));
  } else {
    const io = new IntersectionObserver(
      (entries) => {
        const shown = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => {
            const ra = a.target.getBoundingClientRect();
            const rb = b.target.getBoundingClientRect();
            return ra.top - rb.top || ra.left - rb.left;
          });
        shown.forEach((entry, k) => {
          entry.target.style.transitionDelay = `${k * 80}ms`;
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 }
    );
    plates.forEach((p) => io.observe(p));
  }

  function show(i) {
    current = (i + cats.length) % cats.length;
    const cat = cats[current];
    lbImg.src = cat.file;
    lbImg.alt = cat.name ? `Кот по имени ${cat.name}` : "Безымянный кот";
    lbCaption.textContent = cat.name
      ? `№ ${pad3(cat.id)} · ${cat.name}`
      : `№ ${pad3(cat.id)}`;
    prevBtn.hidden = nextBtn.hidden = cats.length < 2;

    // Перезапуск анимации «из блюра в резкость» на каждое открытие/переключение.
    lbImg.classList.remove("is-revealing");
    void lbImg.offsetWidth;
    lbImg.classList.add("is-revealing");
  }

  function open(i) {
    show(i);
    lightbox.showModal();
    closeBtn.focus();
  }

  prevBtn.addEventListener("click", () => show(current - 1));
  nextBtn.addEventListener("click", () => show(current + 1));
  closeBtn.addEventListener("click", () => lightbox.close());

  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) lightbox.close();
  });

  lightbox.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      show(current - 1);
    }
    if (e.key === "ArrowRight") {
      e.preventDefault();
      show(current + 1);
    }
  });
})();
