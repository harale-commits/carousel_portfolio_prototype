const BRAND_META = {
  premiere: { label: "Adobe Premiere Pro", color: "9999FF" },
  aftereffects: { label: "Adobe After Effects", color: "9999FF" },
  photoshop: { label: "Adobe Photoshop", color: "31A8FF" },
  illustrator: { label: "Adobe Illustrator", color: "FF9A00" },
  adobe: { label: "Adobe Express", color: "EB1000" },
  davinci: { label: "DaVinci Resolve", color: "FF6A00" },
  capcut: { label: "CapCut", color: "FFFFFF" },
  figma: { label: "Figma", color: "F24E1E" },
  canva: { label: "Canva", color: "00C4CC" },
  blender: { label: "Blender", color: "E87D0D" },
  cinema4d: { label: "Cinema 4D", color: "3D8BFF" },
  finalcut: { label: "Final Cut Pro", color: "FFFFFF" },
  instagram: { label: "Instagram", color: "E4405F" },
  tiktok: { label: "TikTok", color: "FFFFFF" },
  youtube: { label: "YouTube", color: "FF0000" },
  linkedin: { label: "LinkedIn", color: "0A66C2" },
  framer: { label: "Framer", color: "FFFFFF" },
  notion: { label: "Notion", color: "FFFFFF" },
  lightroom: { label: "Adobe Lightroom", color: "31A8FF" },
};

/* Full-color, real logo images (rounded-square app-icon look).
   Icon-only marks, hosted locally in assets/brands/ — no CDN dependency. */
const BRAND_LOGOS = {
  premiere: "assets/brands/premiere.svg",
  aftereffects: "assets/brands/aftereffects.svg",
  photoshop: "assets/brands/photoshop.svg",
  illustrator: "assets/brands/illustrator.svg",
  adobe: "assets/brands/adobe.svg",
  lightroom: "assets/brands/lightroom.svg",
  figma: "assets/brands/figma.svg",
  framer: "assets/brands/framer.svg",
  blender: "assets/brands/blender.svg",
  instagram: "assets/brands/instagram.svg",
  tiktok: "assets/brands/tiktok.svg",
  youtube: "assets/brands/youtube.svg",
  linkedin: "assets/brands/linkedin.svg",
  notion: "assets/brands/notion.svg",
  canva: "assets/brands/canva.svg",
  davinci: "assets/brands/davinci.svg",
  capcut: "assets/brands/capcut.svg",
  cinema4d: "assets/brands/cinema4d.svg",
};

/* Four orbit brands per service — tools people actually recognize */
const SERVICE_ICONS = {
  video: ["premiere", "aftereffects", "davinci", "adobe"],
  graphics: ["photoshop", "illustrator", "figma", "canva"],
  cinematic: ["premiere", "blender", "cinema4d", "aftereffects"],
  social: ["instagram", "tiktok", "youtube", "linkedin"],
  reel: ["capcut", "instagram", "tiktok", "lightroom"],
  branding: ["figma", "illustrator", "framer", "notion"],
};

function resolveBrand(key) {
  const meta = BRAND_META[key];
  const paths = window.BRAND_ICON_PATHS || {};
  const pathData = paths[key];
  const logo = BRAND_LOGOS[key] || null;
  /* Need either a real logo image or an inline mark to render */
  if (!meta || (!logo && !pathData)) return null;
  return {
    key,
    label: meta.label,
    color: meta.color,
    logo,
    svg: pathData ? pathData.svg : null,
  };
}

const SERVICE_DATA = {
  video: {
    title: "Video Editing",
    hue: 268,
    services: [
      "Long-form & YouTube edits",
      "Short-form hooks & retention cuts",
      "Color grading & correction",
      "Sound design & audio cleanup",
      "Subtitles, captions & exports",
    ],
  },
  graphics: {
    title: "Graphics",
    hue: 330,
    services: [
      "Social post & carousel design",
      "Thumbnail & cover art",
      "Banner, ad & promo graphics",
      "Logo cleanup & variations",
      "Motion graphic accents",
    ],
  },
  cinematic: {
    title: "Cinematic",
    hue: 204,
    services: [
      "Trailer & teaser edits",
      "Documentary-style pacing",
      "Film color & grain looks",
      "Narrative structure & rhythm",
      "Title sequences & bumpers",
    ],
  },
  social: {
    title: "Social Media",
    hue: 162,
    services: [
      "Platform-native formats",
      "Reels, stories & short clips",
      "Content batching & templates",
      "Carousel & feed packages",
      "Trend-led creative refreshes",
    ],
  },
  reel: {
    title: "Mobile Reel Shoot",
    hue: 38,
    services: [
      "On-location vertical shoots",
      "Product & lifestyle reels",
      "Talking-head & interview capture",
      "B-roll for fast turnaround",
      "Same-day rough cuts",
    ],
  },
  branding: {
    title: "Branding",
    hue: 142,
    services: [
      "Visual identity systems",
      "Brand guidelines & toolkits",
      "Launch & campaign assets",
      "Template kits for teams",
      "Tone-aligned content direction",
    ],
  },
};

let serviceDetailEl = null;
let serviceDetailTween = null;
let floatIconTweens = [];
let iconParallaxHandler = null;
let iconParallaxQuickTo = [];
let orbitResizeHandler = null;
let lastFocusedCard = null;
let isServiceDetailOpen = false;

const ORBIT_LAYOUT = {
  desktop: {
    angles: [188, 216, 324, 352],
    centerYFactor: 0.52,
    radiusXFactor: 0.44,
    radiusYFactor: 0.36,
  },
  mobile: {
    angles: [184, 210, 330, 356],
    centerYFactor: 0.5,
    radiusXFactor: 0.5,
    radiusYFactor: 0.32,
  },
};

function getOrbitLayout() {
  return window.matchMedia("(max-width: 900px)").matches
    ? ORBIT_LAYOUT.mobile
    : ORBIT_LAYOUT.desktop;
}

function killFloatIconAnimations() {
  floatIconTweens.forEach((tween) => tween.kill());
  floatIconTweens = [];

  document.querySelectorAll(".service-detail__float-icon").forEach((icon) => {
    gsap.set(icon, { x: 0, y: 0, rotation: 0 });
    const inner = icon.querySelector(".service-detail__float-icon-inner");
    if (inner) gsap.set(inner, { x: 0, y: 0, rotation: 0 });
  });
}

function stopIconParallax() {
  if (iconParallaxHandler) {
    getServiceDetailEl()?.removeEventListener("mousemove", iconParallaxHandler);
    iconParallaxHandler = null;
  }
  iconParallaxQuickTo = [];
}

function unbindOrbitResize() {
  if (orbitResizeHandler) {
    window.removeEventListener("resize", orbitResizeHandler);
    orbitResizeHandler = null;
  }
}

function getServiceBrandIcons(serviceId) {
  const keys = SERVICE_ICONS[serviceId];
  if (!keys) return [];
  return keys.map(resolveBrand).filter(Boolean);
}

function buildVectorMark(brand, hidden) {
  if (!brand.svg) return "";
  return `<svg class="service-detail__brand-logo service-detail__brand-logo--vector" viewBox="0 0 24 24" aria-hidden="true" focusable="false"${hidden ? " hidden" : ""}>${brand.svg}</svg>`;
}

function buildBrandMark(brand) {
  if (brand.logo) {
    /* Image only — vector fallback stays hidden until img onerror */
    const onError =
      "this.style.display='none';var v=this.nextElementSibling;if(v){v.removeAttribute('hidden');}";
    return (
      `<img class="service-detail__brand-logo service-detail__brand-logo--img" src="${brand.logo}" alt="" loading="eager" decoding="async" draggable="false" onerror="${onError}" />` +
      buildVectorMark(brand, true)
    );
  }
  return buildVectorMark(brand, false);
}

function buildFloatIconMarkup(brands) {
  const depthClasses = ["service-detail__float-icon--depth-near", "", "service-detail__float-icon--depth-far", ""];
  return brands
    .map(
      (brand, index) => `
        <span class="service-detail__float-icon ${depthClasses[index] || ""}" data-float-index="${index}" data-brand="${brand.key}">
          <span class="service-detail__float-icon-inner" style="--brand-color: #${brand.color}" tabindex="0" role="img" aria-label="${brand.label}">
            ${buildBrandMark(brand)}
            <span class="service-detail__brand-tip" aria-hidden="true">${brand.label}</span>
          </span>
        </span>`
    )
    .join("");
}

function populateFloatIcons(detail) {
  const container = detail.querySelector(".service-detail__float-icons");
  const ring = detail.querySelector(".service-detail__orbit-ring");
  if (!container) return;

  container.querySelectorAll(".service-detail__float-icon").forEach((icon) => icon.remove());
  if (ring) container.prepend(ring);
}

function getOrbitBox(detail) {
  const detailRect = detail.getBoundingClientRect();
  const area = detail.querySelector(".service-detail__threads-area");
  const box = (area || detail).getBoundingClientRect();
  return {
    width: box.width,
    height: box.height,
    offsetX: box.left - detailRect.left,
    offsetY: box.top - detailRect.top,
    detailWidth: detailRect.width,
    detailHeight: detailRect.height,
  };
}

function positionOrbitIcons(detail) {
  const container = detail.querySelector(".service-detail__float-icons");
  const icons = detail.querySelectorAll(".service-detail__float-icon");
  const ring = detail.querySelector(".service-detail__orbit-ring");
  if (!container || !icons.length) return;

  const layout = getOrbitLayout();
  const orbit = getOrbitBox(detail);
  if (orbit.detailWidth < 2 || orbit.detailHeight < 2) return;

  const cx = orbit.offsetX + orbit.width / 2;
  const cy = orbit.offsetY + orbit.height * layout.centerYFactor;
  const radiusX = orbit.width * layout.radiusXFactor;
  const radiusY = orbit.height * layout.radiusYFactor;

  icons.forEach((icon, index) => {
    const angleDeg = layout.angles[index] || layout.angles[0];
    const angle = (angleDeg * Math.PI) / 180;
    const x = cx + Math.cos(angle) * radiusX;
    const y = cy + Math.sin(angle) * radiusY;

    icon.style.left = `${x}px`;
    icon.style.top = `${y}px`;
    icon.dataset.orbitX = String(x);
    icon.dataset.orbitY = String(y);
    icon.dataset.orbitAngle = String(angleDeg);
    gsap.set(icon, { xPercent: -50, yPercent: -50, x: 0, y: 0 });

    /* Keep tooltips on-screen for icons hugging the viewport edges */
    const EDGE_PX = 84;
    icon.classList.toggle("service-detail__float-icon--tip-right", x < EDGE_PX);
    icon.classList.toggle(
      "service-detail__float-icon--tip-left",
      orbit.detailWidth - x < EDGE_PX
    );
  });

  if (ring) {
    ring.setAttribute("viewBox", `0 0 ${Math.max(orbit.detailWidth, 1)} ${Math.max(orbit.detailHeight, 1)}`);
    ring.innerHTML = `<ellipse class="service-detail__orbit-path" cx="${cx}" cy="${cy}" rx="${radiusX}" ry="${radiusY}" />`;
  }
}

function getOrbitOrigin(detail) {
  const layout = getOrbitLayout();
  const orbit = getOrbitBox(detail);
  return {
    x: orbit.offsetX + orbit.width / 2,
    y: orbit.offsetY + orbit.height * layout.centerYFactor,
  };
}

function bindOrbitResize(detail) {
  unbindOrbitResize();
  orbitResizeHandler = () => {
    invalidateArcPointCache();
    getArcPointCache();
    arcThreadLayout = null;
    if (!isServiceDetailOpen) return;
    repositionOpenCardBelowArc(lastFocusedCard);
    fitStageUnderCards(lastFocusedCard);
    buildThreadPaths(detail, { settled: true });
    positionOrbitIcons(detail);
  };
  window.addEventListener("resize", orbitResizeHandler);
}

function startFloatIconAnimations(floatIcons) {
  killFloatIconAnimations();
  if (!floatIcons.length || prefersReducedMotion()) return;

  floatIcons.forEach((icon, index) => {
    const inner = icon.querySelector(".service-detail__float-icon-inner");
    if (!inner) return;

    const angleDeg = Number(icon.dataset.orbitAngle || 0);
    const angle = (angleDeg * Math.PI) / 180;
    const tangentX = -Math.sin(angle);
    const tangentY = Math.cos(angle);
    const drift = 6 + (index % 2) * 3;

    floatIconTweens.push(
      gsap.to(inner, {
        x: tangentX * drift,
        y: tangentY * drift,
        duration: 2.8 + index * 0.2,
        yoyo: true,
        repeat: -1,
        ease: "sine.inOut",
        delay: index * 0.12,
      })
    );
    floatIconTweens.push(
      gsap.to(inner, {
        rotation: index % 2 === 0 ? 6 : -6,
        duration: 3.4 + index * 0.18,
        yoyo: true,
        repeat: -1,
        ease: "sine.inOut",
        delay: index * 0.16,
      })
    );
    floatIconTweens.push(
      gsap.to(icon, {
        y: `+=${index % 2 === 0 ? 4 : -4}`,
        duration: 3.8 + index * 0.14,
        yoyo: true,
        repeat: -1,
        ease: "sine.inOut",
        delay: index * 0.1,
      })
    );
  });
}

function startIconParallax(detail, floatIcons) {
  stopIconParallax();
  if (!floatIcons.length || prefersReducedMotion()) return;
  if (window.matchMedia("(max-width: 900px)").matches) return;

  iconParallaxQuickTo = Array.from(floatIcons).map((icon) => ({
    x: gsap.quickTo(icon, "x", { duration: 0.7, ease: window.Motion ? Motion.ease() : "power2.out" }),
    y: gsap.quickTo(icon, "y", { duration: 0.7, ease: window.Motion ? Motion.ease() : "power2.out" }),
  }));

  iconParallaxHandler = (event) => {
    const rect = detail.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width - 0.5;
    const py = (event.clientY - rect.top) / rect.height - 0.5;

    floatIcons.forEach((icon, index) => {
      const depth = index % 2 === 0 ? 1.2 : 0.8;
      iconParallaxQuickTo[index]?.x(-px * 18 * depth);
      iconParallaxQuickTo[index]?.y(-py * 12 * depth);
    });
  };

  detail.addEventListener("mousemove", iconParallaxHandler);
}

function killThreadAnimations() {
  document.querySelectorAll(".service-thread__label").forEach((label) => {
    gsap.killTweensOf(label);
    gsap.set(label, { x: 0, y: 0 });
  });
}

function buildThreadPaths(detail, options = {}) {
  const svg = detail.querySelector(".service-detail__threads-svg");
  const area = detail.querySelector(".service-detail__threads-area");
  const list = detail.querySelector(".service-detail__threads");
  const threads = [...detail.querySelectorAll(".service-thread")];
  if (!svg || !area || !list || !threads.length) return;

  detail.querySelectorAll(".service-thread__label").forEach((label) => {
    gsap.set(label, { x: 0, y: 0 });
  });

  const areaRect = area.getBoundingClientRect();
  const listRect = list.getBoundingClientRect();
  const width = Math.max(areaRect.width, 1);
  const height = Math.max(areaRect.height, 1);
  const spineX = listRect.left - areaRect.left + 14;
  const bend = 11;
  const originX = width / 2;
  const hookY = 12;
  const points = threads.map((thread) => {
    const label = thread.querySelector(".service-thread__label") || thread;
    const labelRect = label.getBoundingClientRect();
    return {
      endX: Math.max(spineX + bend + 6, labelRect.left - areaRect.left - 1),
      endY: labelRect.top - areaRect.top + labelRect.height / 2,
    };
  });

  svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
  svg.setAttribute("preserveAspectRatio", "none");
  svg.innerHTML = points
    .map((point, index) => {
      const prevY = index === 0 ? hookY : points[index - 1].endY;
      const start =
        index === 0
          ? `M ${originX} 0 L ${originX} ${Math.max(4, hookY - 6)} Q ${originX} ${hookY} ${Math.min(originX - 8, Math.max(spineX + bend, originX - 18))} ${hookY} L ${spineX + bend} ${hookY} Q ${spineX} ${hookY} ${spineX} ${hookY + bend}`
          : `M ${spineX} ${prevY}`;
      const path = `${start} L ${spineX} ${Math.max(prevY, point.endY - bend)} Q ${spineX} ${point.endY} ${spineX + bend} ${point.endY} L ${point.endX} ${point.endY}`;
      return `<path class="service-thread__path" data-index="${index}" d="${path}" />`;
    })
    .join("");

  if (options.settled) {
    svg.querySelectorAll(".service-thread__path").forEach((path) => {
      gsap.set(path, { autoAlpha: 1, strokeDashoffset: 0 });
    });
  }
}

let arcPointCache = null;
let arcThreadCard = null;
let arcThreadFollowActive = false;

function invalidateArcPointCache() {
  arcPointCache = null;
}

function getArcPointCache() {
  const path = document.querySelector("#arc-track-outer") || document.querySelector("#arc-path");
  if (!path) return null;
  const d = path.getAttribute("d") || "";
  if (arcPointCache && arcPointCache.path === path && arcPointCache.d === d) return arcPointCache;

  const length = path.getTotalLength();
  const steps = 120;
  const points = new Array(steps + 1);
  for (let i = 0; i <= steps; i += 1) {
    const point = path.getPointAtLength((length * i) / steps);
    points[i] = { x: point.x, y: point.y };
  }
  arcPointCache = { path, d, points };
  return arcPointCache;
}

function getArcScreenPointAtX(screenX) {
  const svg = document.querySelector(".arc-svg");
  const cache = getArcPointCache();
  const ctm = svg?.getScreenCTM();
  if (!svg || !cache || !ctm) return null;

  const svgPoint = svg.createSVGPoint();
  let best = null;
  for (let i = 0; i < cache.points.length; i += 1) {
    const point = cache.points[i];
    svgPoint.x = point.x;
    svgPoint.y = point.y;
    const screen = svgPoint.matrixTransform(ctm);
    const dist = Math.abs(screen.x - screenX);
    if (!best || dist < best.dist) best = { x: screen.x, y: screen.y, dist };
  }
  return best;
}

function followArcCardThread() {
  if (!isServiceDetailOpen || !arcThreadCard) return;
  drawArcCardThread(arcThreadCard);
}

function startArcThreadFollow(card) {
  arcThreadCard = card;
  cacheArcThreadLayout(card);
  if (arcThreadFollowActive || typeof gsap === "undefined") return;
  arcThreadFollowActive = true;
  gsap.ticker.add(followArcCardThread);
}

function stopArcThreadFollow() {
  if (arcThreadFollowActive && typeof gsap !== "undefined") gsap.ticker.remove(followArcCardThread);
  arcThreadFollowActive = false;
  arcThreadCard = null;
  arcThreadLayout = null;
}

function getOpenCardYBelowArc(card) {
  const currentY = Number(gsap.getProperty(card, "y")) || 0;
  const rect = card.getBoundingClientRect();
  const samples = [rect.left + 6, (rect.left + rect.right) / 2, rect.right - 6]
    .map((x) => getArcScreenPointAtX(x))
    .filter(Boolean);
  if (!samples.length) return currentY;

  const arcBottom = Math.max(...samples.map((point) => point.y));
  const gap = Math.round(Math.min(Math.max(window.innerHeight * 0.035, 24), 38));
  const drop = Math.max(0, arcBottom + gap - rect.top);
  return currentY + drop;
}

function hideArcCardThread() {
  const thread = document.querySelector(".folder-arc-thread");
  if (!thread) return;
  thread.hidden = true;
  thread.setAttribute("hidden", "");
}

let arcThreadLayout = null;

function cacheArcThreadLayout(card) {
  const stage = document.querySelector(".carousel-stage");
  if (!stage || !card) {
    arcThreadLayout = null;
    return null;
  }

  const cardRect = card.getBoundingClientRect();
  const arcPoint = getArcScreenPointAtX((cardRect.left + cardRect.right) / 2);
  if (!arcPoint) {
    arcThreadLayout = null;
    return null;
  }

  const stageRect = stage.getBoundingClientRect();
  arcThreadLayout = {
    card,
    x1: arcPoint.x - stageRect.left,
    y1: arcPoint.y - stageRect.top,
    x2: (cardRect.left + cardRect.right) / 2 - stageRect.left,
    cardTop: cardRect.top - stageRect.top,
    cardY: Number(gsap.getProperty(card, "y")) || 0,
    width: Math.max(stageRect.width, 1),
    height: Math.max(stageRect.height, 1),
  };
  return arcThreadLayout;
}

function drawArcCardThread(card, { refresh = false } = {}) {
  const stage = document.querySelector(".carousel-stage");
  const thread = stage?.querySelector(".folder-arc-thread");
  const path = thread?.querySelector(".folder-arc-thread__path");
  if (!stage || !thread || !path || !card) return;

  if (refresh || !arcThreadLayout || arcThreadLayout.card !== card) cacheArcThreadLayout(card);
  if (!arcThreadLayout) return;

  const y = Number(gsap.getProperty(card, "y")) || 0;
  const y2 = arcThreadLayout.cardTop + (y - arcThreadLayout.cardY);

  thread.hidden = false;
  thread.removeAttribute("hidden");
  thread.style.setProperty("--service-hue", getServiceDetailEl()?.style.getPropertyValue("--service-hue") || "268");
  thread.setAttribute("viewBox", `0 0 ${arcThreadLayout.width} ${arcThreadLayout.height}`);
  path.setAttribute("d", `M ${arcThreadLayout.x1} ${arcThreadLayout.y1} L ${arcThreadLayout.x2} ${Math.max(arcThreadLayout.y1, y2)}`);
}

let openCardRestY = null;
let pendingOpenMotion = null;

function cancelPendingOpenMotion() {
  if (!pendingOpenMotion) return;
  cancelAnimationFrame(pendingOpenMotion.id);
  pendingOpenMotion = null;
}

function scheduleOpenMotion(task) {
  cancelPendingOpenMotion();
  const pending = { id: 0 };
  pendingOpenMotion = pending;
  /* The click handler measures the open layout before it returns. Starting the
     drop and scroll in that same blocked turn makes the first painted frame
     jump ahead by the handler time. Begin motion on the next frame instead. */
  pending.id = requestAnimationFrame(() => {
    if (pendingOpenMotion !== pending || !isServiceDetailOpen) return;
    pendingOpenMotion = null;
    task();
  });
}

function placeOpenCardBelowArc(card, { animate = false } = {}) {
  if (!card) return openCardRestY ?? 0;
  if (openCardRestY == null) openCardRestY = Number(gsap.getProperty(card, "y")) || 0;
  const openY = getOpenCardYBelowArc(card);
  if (typeof expandFolderCard === "function") expandFolderCard(card, openCardRestY);
  gsap.killTweensOf(card);

  if (!animate || prefersReducedMotion()) {
    gsap.set(card, { y: openY });
    drawArcCardThread(card);
    return openY;
  }

  gsap.set(card, { y: openCardRestY });
  startArcThreadFollow(card);
  gsap.to(card, {
    y: openY,
    duration: 0.5,
    ease: "power2.inOut",
    onComplete: () => drawArcCardThread(card, { refresh: true }),
  });
  return openY;
}

function repositionOpenCardBelowArc(card) {
  if (!card) return;
  if (openCardRestY != null) gsap.set(card, { y: openCardRestY });
  const openY = getOpenCardYBelowArc(card);
  gsap.set(card, { y: openY });
  drawArcCardThread(card);
}

function getServiceDetailEl() {
  if (!serviceDetailEl) {
    serviceDetailEl = document.getElementById("service-detail");
  }
  return serviceDetailEl;
}

function getCarouselChrome() {
  return [];
}

function lockArcToStage() {
  const stage = document.querySelector(".carousel-stage");
  if (!stage || stage.style.getPropertyValue("--arc-stage-height")) return;
  stage.style.setProperty("--arc-stage-height", `${stage.getBoundingClientRect().height}px`);
}

function unlockArcFromStage() {
  document.querySelector(".carousel-stage")?.style.removeProperty("--arc-stage-height");
}

function fitStageUnderCards(sourceCard) {
  const stage = document.querySelector(".carousel-stage");
  const card = sourceCard || lastFocusedCard;
  if (!stage || !card) return;

  const stageRect = stage.getBoundingClientRect();
  const cardBottom = card.getBoundingClientRect().bottom - stageRect.top;
  const height = Math.max(220, Math.ceil(cardBottom + 8));
  stage.style.height = `${height}px`;
  stage.style.minHeight = `${height}px`;
}

function resetStageFit() {
  const stage = document.querySelector(".carousel-stage");
  if (!stage) return;
  stage.style.height = "";
  stage.style.minHeight = "";
  unlockArcFromStage();
}

function placeFolderChrome(expanded) {
  const stage = document.querySelector(".carousel-stage");
  const detail = getServiceDetailEl();
  const progress = document.querySelector(".carousel-progress");
  if (!stage || !detail || !progress) return;

  if (expanded) {
    detail.after(progress);
    progress.classList.add("is-folder-chrome");
  } else {
    stage.appendChild(progress);
    progress.classList.remove("is-folder-chrome");
  }
}

function scrollFolderPage(y, immediate = false, onComplete) {
  if (typeof scrollPageTo === "function") {
    scrollPageTo(y, { immediate, duration: 0.5, onComplete });
    return;
  }
  window.scrollTo({
    top: Math.max(0, y),
    behavior: immediate || prefersReducedMotion() ? "auto" : "smooth",
  });
  onComplete?.();
}

function getOpenFolderVisualTop(sourceCard) {
  let top = sourceCard.getBoundingClientRect().top;
  sourceCard.querySelectorAll(".file-sheet, .file-pocket").forEach((node) => {
    const rect = node.getBoundingClientRect();
    if (rect.height > 1) top = Math.min(top, rect.top);
  });
  return top;
}

function getOpenFolderScrollTarget(sourceCard) {
  const cardRect = sourceCard.getBoundingClientRect();
  const arcPoint = getArcScreenPointAtX((cardRect.left + cardRect.right) / 2);
  const folderTop = getOpenFolderVisualTop(sourceCard);
  const anchorTop = arcPoint ? Math.min(folderTop, arcPoint.y) : folderTop;
  const desiredTop = Math.min(Math.max(window.innerHeight * 0.08, 28), 72);
  let target = window.scrollY + (anchorTop - desiredTop);

  const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
  return Math.min(Math.max(0, target), maxScroll);
}

function revealOpenFolder(sourceCard) {
  const detail = getServiceDetailEl();
  if (!sourceCard || !detail || detail.hidden) return;
  if (typeof refreshFolderScroll === "function") refreshFolderScroll();

  const target = getOpenFolderScrollTarget(sourceCard);
  if (Math.abs(target - window.scrollY) > 4) scrollFolderPage(target, prefersReducedMotion());
}

function restoreFolderScroll(onComplete) {
  if (typeof refreshFolderScroll === "function") refreshFolderScroll();
  const card = lastFocusedCard;
  const desiredTop = typeof getFolderRestoreCardTop === "function" ? getFolderRestoreCardTop() : card?.getBoundingClientRect().top ?? 0;
  const currentTop = card?.getBoundingClientRect().top ?? desiredTop;
  const currentY = card ? Number(gsap.getProperty(card, "y")) || 0 : 0;
  const restY = openCardRestY ?? currentY;
  /* Close returns the card to the arc while the page scrolls. Aim at that rested place,
     otherwise the pin snaps back after the card has already moved. */
  const restTop = currentTop - (currentY - restY);
  const target = Math.max(0, window.scrollY + (restTop - desiredTop));
  if (Math.abs(window.scrollY - target) < 4) {
    onComplete?.();
    return;
  }
  scrollFolderPage(target, prefersReducedMotion(), onComplete);
}

function getSiblingCards(sourceCard) {
  if (!sourceCard) return [];
  const activeItem = sourceCard.closest(".carousel-item");
  return items
    .filter((item) => item !== activeItem)
    .map((item) => item.querySelector(".file-card"))
    .filter(Boolean);
}

function resetCardMotionProps(cards) {
  cards.forEach((card) => {
    if (!card) return;
    gsap.set(card, { clearProps: "opacity,visibility,transform,scale,x,y,rotation,filter" });
    card
      .querySelectorAll(
        ".file-sheet, .file-pocket, .file-pocket-shine, .file-flap, .file-flap-edge, .file-flap-body, .file-flap-copy, .file-flap-bottom, .file-flap-top, .file-menu, .card-title, .card-tagline, .card-meta"
      )
      .forEach((el) => {
        gsap.set(el, { clearProps: "all" });
      });
  });
}

function resetAllFolderCards() {
  resetCardMotionProps(
    items.map((item) => item.querySelector(".file-card")).filter(Boolean)
  );
}

function isMobilePerf() {
  return document.body.classList.contains("is-mobile-perf");
}

function canSoftBlur() {
  return !isMobilePerf() && !prefersReducedMotion();
}

function populateServiceDetail(serviceId) {
  const data = SERVICE_DATA[serviceId];
  const detail = getServiceDetailEl();
  if (!data || !detail) return;

  detail.style.setProperty("--service-hue", data.hue);
  detail.dataset.service = serviceId;

  const title = detail.querySelector(".service-detail__title");
  const list = detail.querySelector(".service-detail__threads");

  if (title) title.textContent = data.title;
  if (list) {
    list.innerHTML = data.services
      .map(
        (item, index) => `<li class="service-thread" style="--thread-i: ${index}">
          <span class="service-thread__label">${item}</span>
        </li>`
      )
      .join("");
  }

  populateFloatIcons(detail);

  document.documentElement.style.setProperty("--glow-hue", data.hue);
}

function openServiceDetail(serviceId, sourceCard) {
  const detail = getServiceDetailEl();
  const stage = document.querySelector(".carousel-stage");
  if (!detail || !stage || !SERVICE_DATA[serviceId]) return;

  lastFocusedCard = sourceCard || null;
  populateServiceDetail(serviceId);

  if (serviceDetailTween) serviceDetailTween.kill();

  isServiceDetailOpen = true;
  lockArcToStage();
  const lockedStageHeight = stage.getBoundingClientRect().height;
  stage.style.height = `${lockedStageHeight}px`;
  stage.style.minHeight = `${lockedStageHeight}px`;
  if (typeof lockServiceViewScroll === "function") lockServiceViewScroll();
  document.querySelector(".hero-pin")?.classList.add("is-folder-expanded");
  if (typeof refreshCarouselPosition === "function") refreshCarouselPosition();
  stage.classList.add("is-service-view");
  openCardRestY = Number(gsap.getProperty(sourceCard, "y")) || 0;
  sourceCard?.classList.add("is-folder-open", "is-folder-expanded");
  sourceCard?.closest(".carousel-item")?.classList.add("is-folder-expanded");
  gsap.killTweensOf(sourceCard);
  gsap.set(sourceCard, { y: openCardRestY });
  const openY = getOpenCardYBelowArc(sourceCard);
  sourceCard?.setAttribute("aria-expanded", "true");
  gsap.set(sourceCard, { y: openY });
  fitStageUnderCards(sourceCard);
  const openStageHeight = stage.getBoundingClientRect().height;

  detail.hidden = false;
  detail.removeAttribute("hidden");
  detail.setAttribute("aria-hidden", "false");
  placeFolderChrome(true);

  gsap.set(detail, { autoAlpha: 1, opacity: 1, visibility: "visible" });
  buildThreadPaths(detail);
  positionOrbitIcons(detail);
  bindOrbitResize(detail);
  if (typeof refreshFolderScroll === "function") refreshFolderScroll();

  const openScrollTarget = getOpenFolderScrollTarget(sourceCard);
  const animateOpen = !prefersReducedMotion();
  if (animateOpen) {
    gsap.set(sourceCard, { y: openCardRestY });
    stage.style.height = `${lockedStageHeight}px`;
    stage.style.minHeight = `${lockedStageHeight}px`;
    hideArcCardThread();
  } else {
    placeOpenCardBelowArc(sourceCard, { animate: false });
    fitStageUnderCards(sourceCard);
    if (Math.abs(openScrollTarget - window.scrollY) > 4) {
      scrollFolderPage(openScrollTarget, true);
    }
  }

  const threads = detail.querySelectorAll(".service-thread");
  const threadPaths = detail.querySelectorAll(".service-thread__path");
  const floatIcons = detail.querySelectorAll(".service-detail__float-icon");
  const floatIconInners = detail.querySelectorAll(".service-detail__float-icon-inner");
  const orbitRing = detail.querySelector(".service-detail__orbit-path");
  const title = detail.querySelector(".service-detail__title");
  const panel = detail.querySelector(".service-detail__panel");
  const siblingCards = getSiblingCards(sourceCard);
  const orbitOrigin = getOrbitOrigin(detail);

  if (prefersReducedMotion()) {
    gsap.set(siblingCards, { autoAlpha: 0.55 });
    gsap.set(detail, { autoAlpha: 1 });
    gsap.set(title, { autoAlpha: 1 });
    gsap.set(panel, { autoAlpha: 1, scale: 1 });
    gsap.set(orbitRing, { autoAlpha: 0.35, strokeDashoffset: 0 });
    gsap.set(floatIcons, {
      autoAlpha: 0.94,
      scale: 1,
      xPercent: -50,
      yPercent: -50,
      x: 0,
      y: 0,
      rotation: 0,
    });
    gsap.set(floatIconInners, { scale: 1, x: 0, y: 0, rotation: 0 });
    gsap.set(threadPaths, { autoAlpha: 1, strokeDashoffset: 0 });
    gsap.set(threads, { autoAlpha: 1, scale: 1 });
    sourceCard?.focus({ preventScroll: true });
    revealOpenFolder(sourceCard);
    return;
  }

  gsap.set(panel, { autoAlpha: 1, scale: 1 });
  gsap.set(title, { autoAlpha: 1 });
  gsap.set(orbitRing, { autoAlpha: 0, strokeDashoffset: 160 });
  floatIcons.forEach((icon) => {
    const targetX = parseFloat(icon.dataset.orbitX || "0");
    const targetY = parseFloat(icon.dataset.orbitY || "0");
    gsap.set(icon, {
      autoAlpha: 0,
      scale: 0.2,
      xPercent: -50,
      yPercent: -50,
      x: orbitOrigin.x - targetX,
      y: orbitOrigin.y - targetY,
      rotation: 0,
      force3D: true,
    });
    const inner = icon.querySelector(".service-detail__float-icon-inner");
    if (inner) gsap.set(inner, { x: 0, y: 0, rotation: 0, scale: 0.75, force3D: true });
  });
  gsap.set(threadPaths, { autoAlpha: 0, strokeDashoffset: 120 });
  gsap.set(threads, { autoAlpha: 0, y: 10, scale: 0.96 });
  gsap.set(detail, { opacity: 1 });

  scheduleOpenMotion(() => {
    /* Height tweening reflows the folder on every frame. Set the open size once,
       then let the card drop and the page scroll run on transforms. */
    stage.style.height = `${openStageHeight}px`;
    stage.style.minHeight = `${openStageHeight}px`;
    arcThreadLayout = null;
    placeOpenCardBelowArc(sourceCard, { animate: true });
    buildThreadPaths(detail);
    const liveThreadPaths = detail.querySelectorAll(".service-thread__path");
    gsap.set(liveThreadPaths, { autoAlpha: 0, strokeDashoffset: 120 });
    if (Math.abs(openScrollTarget - window.scrollY) > 4) {
      scrollFolderPage(openScrollTarget, false);
    }

    serviceDetailTween = gsap.timeline({
      defaults: { ease: window.Motion ? Motion.ease() : "power2.out" },
      onComplete: () => {
        drawArcCardThread(sourceCard, { refresh: true });
        stopArcThreadFollow();
        positionOrbitIcons(detail);
        floatIcons.forEach((icon) => {
          gsap.set(icon, { x: 0, y: 0, xPercent: -50, yPercent: -50, scale: 1, autoAlpha: 0.94 });
        });
        startFloatIconAnimations(floatIcons);
        startIconParallax(detail, floatIcons);
        sourceCard?.focus({ preventScroll: true });
      },
    });

    serviceDetailTween.to(siblingCards, { autoAlpha: 0.72, duration: 0.32, stagger: 0.02 }, 0);

    const stringsAt = 0.12;
    serviceDetailTween.to(
      liveThreadPaths,
      {
        autoAlpha: 1,
        strokeDashoffset: 0,
        duration: 0.5,
        stagger: 0.06,
        ease: window.Motion ? Motion.ease() : "power1.out",
      },
      stringsAt
    );
    serviceDetailTween.to(
      threads,
      { autoAlpha: 1, y: 0, scale: 1, duration: 0.38, stagger: 0.06 },
      stringsAt + 0.08
    );
    serviceDetailTween.to(
      orbitRing,
      {
        autoAlpha: 0.42,
        strokeDashoffset: 0,
        duration: 0.55,
        ease: window.Motion ? Motion.ease() : "power1.out",
      },
      stringsAt + 0.08
    );
    serviceDetailTween.to(
      floatIcons,
      {
        autoAlpha: 0.94,
        scale: 1,
        x: 0,
        y: 0,
        xPercent: -50,
        yPercent: -50,
        rotation: 0,
        duration: 0.55,
        stagger: 0.07,
        ease: window.Motion ? Motion.springSnap() : "back.out(1.5)",
        force3D: true,
      },
      stringsAt + 0.1
    );
    serviceDetailTween.to(
      floatIconInners,
      {
        scale: 1,
        duration: 0.4,
        stagger: 0.07,
        ease: window.Motion ? Motion.springUi() : "back.out(1.2)",
      },
      stringsAt + 0.14
    );
    serviceDetailTween.add(() => {
      drawArcCardThread(sourceCard, { refresh: true });
    }, 0.5);
  });
}

function closeServiceDetail() {
  const detail = getServiceDetailEl();
  const stage = document.querySelector(".carousel-stage");
  if (!detail || !stage || !isServiceDetailOpen) return;

  cancelPendingOpenMotion();
  stopArcThreadFollow();
  if (serviceDetailTween) serviceDetailTween.kill();
  killThreadAnimations();
  killFloatIconAnimations();
  stopIconParallax();
  unbindOrbitResize();

  const floatIcons = detail.querySelectorAll(".service-detail__float-icon");
  const floatIconInners = detail.querySelectorAll(".service-detail__float-icon-inner");
  const title = detail.querySelector(".service-detail__title");
  const threads = detail.querySelectorAll(".service-thread");
  const threadPaths = detail.querySelectorAll(".service-thread__path");
  const orbitRing = detail.querySelector(".service-detail__orbit-path");
  const orbitOrigin = getOrbitOrigin(detail);
  const siblingCards = getSiblingCards(lastFocusedCard);

  gsap.killTweensOf(floatIcons);
  gsap.killTweensOf(floatIconInners);

  if (typeof collapseFolderCard === "function") collapseFolderCard(lastFocusedCard);
  lastFocusedCard?.setAttribute("aria-expanded", "false");

  let settled = false;
  let animDone = false;
  let scrollDone = false;
  const finish = () => {
    if (settled) return;
    settled = true;
    gsap.killTweensOf(detail);
    gsap.set(title, { clearProps: "opacity,visibility" });
    gsap.set(siblingCards, { clearProps: "opacity,visibility" });
    const restoreY = typeof getFolderRestoreScrollY === "function" ? getFolderRestoreScrollY() : window.scrollY;
    const heldMinHeight = document.body.style.minHeight;
    document.body.style.minHeight = `${Math.max(document.documentElement.scrollHeight, restoreY + window.innerHeight)}px`;
    /* Restore the pinned hero height before the stage is released.
       An auto-height pin lets the stage collapse, and the arc snaps with it. */
    const lockedStageHeight = stage.style.getPropertyValue("--arc-stage-height");
    if (lockedStageHeight) {
      stage.style.height = lockedStageHeight;
      stage.style.minHeight = lockedStageHeight;
    }
    const cardTopBeforeRestore = lastFocusedCard?.getBoundingClientRect().top ?? 0;
    document.querySelector(".hero-pin")?.classList.remove("is-folder-expanded");
    stage.classList.remove("is-service-view");
    resetStageFit();
    placeFolderChrome(false);
    hideArcCardThread();
    openCardRestY = null;
    gsap.set(detail, { autoAlpha: 0 });
    detail.hidden = true;
    detail.setAttribute("aria-hidden", "true");
    isServiceDetailOpen = false;
    if (typeof unlockServiceViewScroll === "function") unlockServiceViewScroll();
    document.body.style.minHeight = heldMinHeight;
    if (typeof refreshCarouselPosition === "function") refreshCarouselPosition();
    const cardTopAfterRestore = lastFocusedCard?.getBoundingClientRect().top ?? cardTopBeforeRestore;
    const restoreShift = cardTopAfterRestore - cardTopBeforeRestore;
    if (Math.abs(restoreShift) > 1) {
      const nextY = Math.max(0, window.scrollY + restoreShift);
      window.scrollTo(0, nextY);
      window.Motion?.getLenis?.()?.scrollTo?.(nextY, { immediate: true });
    }
    if (lastFocusedCard) lastFocusedCard.focus({ preventScroll: true });
  };
  const tryFinish = () => {
    if (animDone && scrollDone) finish();
  };

  restoreFolderScroll(() => {
    scrollDone = true;
    tryFinish();
  });

  if (prefersReducedMotion()) {
    animDone = true;
    tryFinish();
    return;
  }

  serviceDetailTween = gsap.timeline({
    defaults: { ease: window.Motion ? Motion.ease() : "power2.out" },
    onComplete: () => {
      animDone = true;
      tryFinish();
    },
  });

  serviceDetailTween.to(
    floatIcons,
    {
      autoAlpha: 0,
      scale: 0.22,
      x: (i, el) => orbitOrigin.x - parseFloat(el.dataset.orbitX || "0"),
      y: (i, el) => orbitOrigin.y - parseFloat(el.dataset.orbitY || "0"),
      duration: 0.28,
      stagger: 0.03,
      force3D: true,
    },
    0
  );
  serviceDetailTween.to(floatIconInners, { scale: 0.75, duration: 0.2, stagger: 0.03 }, 0);
  serviceDetailTween.to(threadPaths, { autoAlpha: 0, duration: 0.18 }, 0);
  serviceDetailTween.to(threads, { autoAlpha: 0, y: 8, scale: 0.96, duration: 0.2 }, 0);
  serviceDetailTween.to(orbitRing, { autoAlpha: 0, duration: 0.2 }, 0);
  serviceDetailTween.to(siblingCards, { autoAlpha: 1, duration: 0.28, stagger: 0.02 }, 0.12);
  serviceDetailTween.to(detail, { autoAlpha: 0, duration: 0.22 }, 0.24);
  serviceDetailTween.call(() => {
    animDone = true;
    tryFinish();
  }, null, 0.5);
}

function getServiceIdFromItem(item) {
  return item?.querySelector(".file-card")?.dataset.service || null;
}

function handleCardActivate(item) {
  const card = item?.querySelector(".file-card");
  if (isServiceDetailOpen) {
    if (card && card === lastFocusedCard) closeServiceDetail();
    return;
  }
  const serviceId = getServiceIdFromItem(item);
  if (!serviceId || !card) return;
  openServiceDetail(serviceId, card);
}

function initServiceScreen() {
  const detail = getServiceDetailEl();
  if (!detail) return;

  window.addEventListener("keydown", (e) => {
    if (!isServiceDetailOpen) return;
    if (e.key === "Escape") {
      e.preventDefault();
      closeServiceDetail();
    }
  });

  items.forEach((item) => {
    const card = item.querySelector(".file-card");
    if (!card) return;

    card.setAttribute("role", "button");
    card.setAttribute("tabindex", "0");
    card.setAttribute("aria-expanded", "false");
    card.setAttribute("aria-controls", "service-detail");
    card.setAttribute(
      "aria-label",
      `View ${card.querySelector(".card-title")?.textContent || "service"} services`
    );

    card.addEventListener("click", (e) => {
      if (typeof cardNavigating !== "undefined" && cardNavigating) return;
      e.preventDefault();
      handleCardActivate(item);
    });

    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        handleCardActivate(item);
      }
    });
  });

  resetAllFolderCards();
  requestAnimationFrame(() => getArcPointCache());
}
