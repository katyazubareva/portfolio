/* =========================================================
   PROJECT DOCK — shared by all project pages

   Usage on a page (paths relative to that page):
     <link rel="stylesheet" href="../dock.css">
     <script src="../dock.js" defer></script>

   Links and icons are resolved against the folder this script
   lives in (the site root), so the dock works on any host,
   including a GitHub Pages sub-path like /portfolio/.

   To add a project to the dock, add it to DOCK_PROJECTS.
========================================================= */

(() => {

  const DOCK_PROJECTS = [
    {
      name: "Medixy",
      href: "medixy/",
      icon: "assets/Medixy_icon.webp"
    },
    {
      name: "QuickFront",
      href: "quickfront/",
      icon: "assets/QuickFront_icon.webp"
    },
    {
      name: "EchoBlade",
      href: "echo-blade/",
      icon: "assets/EchoBlade_icon.webp"
    },
    {
      name: "Shunli",
      href: "shunli/",
      icon: "assets/Shunli_icon.webp"
    }
  ];


  /* =========================================================
     RENDER
  ========================================================= */

  const script =
    document.currentScript ||
    document.querySelector('script[src*="dock.js"]');

  const siteRoot =
    new URL("./", script ? script.src : window.location.href);

  const resolve =
    path => new URL(path, siteRoot).href;

  // Bump when an icon file is replaced under the same name,
  // so browsers fetch the new image instead of a cached one.
  const ICON_VERSION = 6;

  function dockItem({ name, href, icon }, extraClass = "") {

    const url =
      resolve(href);

    const current =
      new URL(url).pathname === window.location.pathname;

    return `
      <a
        class="dock-item ${extraClass} ${current ? "current" : ""}"
        href="${url}"
        aria-label="${name}"
        ${current ? 'aria-current="page"' : ""}
      >
        <img src="${resolve(icon)}?v=${ICON_VERSION}" alt="" draggable="false">
        <span class="dock-tooltip">${name}</span>
      </a>
    `;
  }

  const dock =
    document.createElement("nav");

  dock.className = "project-dock";
  dock.setAttribute("aria-label", "Projects navigation");

  dock.innerHTML = `
    ${dockItem(
      {
        name: "Home",
        href: "./",
        icon: "assets/Home_icon.webp"
      },
      "dock-home"
    )}
    <span class="dock-separator" aria-hidden="true"></span>
    ${DOCK_PROJECTS.map(project => dockItem(project)).join("")}
  `;

  document.body.appendChild(dock);


  /* =========================================================
     MAGNIFICATION

     Each icon grows depending on how close the cursor is
     to its center (cosine falloff, like the macOS Dock).
  ========================================================= */

  const canHover =
    window.matchMedia("(hover: hover) and (pointer: fine)");

  const reducedMotion =
    window.matchMedia("(prefers-reduced-motion: reduce)");

  const items =
    [...dock.querySelectorAll(".dock-item")];

  // Distance (px) at which an icon stops being magnified.
  const RANGE = 170;

  let pointerX = null;
  let frame = null;

  function magnify() {

    frame = null;

    items.forEach(item => {

      if (pointerX === null) {
        item.style.setProperty("--s", 0);
        return;
      }

      const rect =
        item.getBoundingClientRect();

      const distance =
        Math.abs(pointerX - (rect.left + rect.width / 2));

      const s =
        distance >= RANGE
          ? 0
          : (Math.cos((distance / RANGE) * Math.PI) + 1) / 2;

      item.style.setProperty("--s", s.toFixed(3));
    });
  }

  function requestMagnify() {
    if (!frame) {
      frame = requestAnimationFrame(magnify);
    }
  }

  dock.addEventListener("mousemove", event => {

    if (!canHover.matches || reducedMotion.matches) {
      return;
    }

    pointerX = event.clientX;

    requestMagnify();
  });

  dock.addEventListener("mouseleave", () => {

    pointerX = null;

    requestMagnify();
  });

})();
