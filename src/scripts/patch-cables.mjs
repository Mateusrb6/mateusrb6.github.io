// Draws each patch cable from its port to its card, using their real positions.
// Without JavaScript the coloured ports and cards still show which goes with which.
const SVG = "http://www.w3.org/2000/svg";
const stacked = window.matchMedia("(max-width: 759px)");

// A rounded block centred on x, y.
const plug = (x, y, width, height) => {
  const rect = document.createElementNS(SVG, "rect");
  Object.entries({ x: x - width / 2, y: y - height / 2, width, height, rx: 2 })
    .forEach(([name, value]) => rect.setAttribute(name, String(value)));
  return rect;
};

const draw = (patch) => {
  const origin = patch.getBoundingClientRect();
  const box = (element) => {
    const rect = element.getBoundingClientRect();
    return {
      left: rect.left - origin.left,
      right: rect.right - origin.left,
      top: rect.top - origin.top,
      bottom: rect.bottom - origin.top,
      x: rect.left - origin.left + rect.width / 2,
      y: rect.top - origin.top + rect.height / 2,
      width: rect.width,
      height: rect.height,
    };
  };
  const panel = box(patch.querySelector(".hub-panel"));
  const cables = [...patch.querySelectorAll(".hub-cable")];

  cables.forEach((cable, index) => {
    const color = cable.dataset.color;
    const jack = box(patch.querySelector(`.hub-port.${color} .hub-jack`));
    const card = box(patch.querySelector(`.hub-route.${color}`));
    const path = document.createElementNS(SVG, "path");
    const start = jack.y;
    let end;

    if (stacked.matches) {
      // One lane per cable beside the cards. The first card takes the inner lane
      // and the lowest run, so no cable crosses another.
      const lane = card.right + 13 + index * 9;
      const run = panel.bottom + 14 + (cables.length - 1 - index) * 9;
      const entry = card.top + 27;
      const bend = Math.min(10, (lane - jack.x) / 2);
      path.setAttribute("d", [
        `M${jack.x} ${start}V${run - bend}`,
        `Q${jack.x} ${run} ${jack.x + bend} ${run}`,
        `H${lane - bend}`,
        `Q${lane} ${run} ${lane} ${run + bend}`,
        `V${entry - 8}`,
        `Q${lane} ${entry} ${lane - 8} ${entry}`,
        `H${card.right}`,
      ].join(""));
      end = plug(card.right + 2, entry, 8, 13);
    } else {
      const slack = (card.top - panel.bottom) * 0.6;
      path.setAttribute("d", `M${jack.x} ${start}V${panel.bottom}C${jack.x} ${panel.bottom + slack} ${card.x} ${card.top - slack} ${card.x} ${card.top}`);
      end = plug(card.x, card.top - 4, 17, 12);
    }
    // The connector fills the jack, leaving a thin dark rim, and tapers to the cable.
    const connector = plug(jack.x, jack.y, jack.width - 4, jack.height - 4);
    const boot = plug(jack.x, jack.bottom + 1, Math.min(jack.width * 0.55, 18), 8);
    cable.replaceChildren(path, boot, connector, end);
  });
};

export const initializePatchCables = () => {
  const patch = document.querySelector(".hub-patch");
  if (!patch) return;
  // The observer also fires once on observe, which makes the first drawing.
  new ResizeObserver((_, observer) => {
    // Page transitions remove the panel, which reports a zero size.
    if (patch.isConnected) draw(patch);
    else observer.disconnect();
  }).observe(patch);
};
