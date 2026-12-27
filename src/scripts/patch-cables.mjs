// Draws each patch cable from its port to its outlet, using their real positions.
// Without JavaScript the coloured ports and outlets still show which goes with which.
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
    const left = rect.left - origin.left;
    const top = rect.top - origin.top;
    return {
      left, top, width: rect.width, height: rect.height,
      right: left + rect.width, bottom: top + rect.height,
      x: left + rect.width / 2, y: top + rect.height / 2,
    };
  };
  // The connector fills the jack, leaving a thin dark rim.
  const connector = (jack) => plug(jack.x, jack.y, jack.width - 4, jack.height - 4);
  const panel = box(patch.querySelector(".hub-panel"));
  const cables = [...patch.querySelectorAll(".hub-cable")];

  cables.forEach((cable, index) => {
    const color = cable.dataset.color;
    const port = box(patch.querySelector(`.hub-port.${color} .hub-jack`));
    const outlet = box(patch.querySelector(`.hub-outlet.${color}`));
    const jack = box(patch.querySelector(`.hub-outlet.${color} .hub-jack`));
    const path = document.createElementNS(SVG, "path");
    const bootWidth = (width) => Math.min(width * 0.55, 18);
    let boot;

    if (stacked.matches) {
      // One lane per cable beside the outlets. The first outlet takes the inner lane
      // and the lowest run, so no cable crosses another.
      const lane = outlet.right + 9 + index * 9;
      const run = panel.bottom + 14 + (cables.length - 1 - index) * 9;
      const bend = Math.min(10, (lane - port.x) / 2);
      path.setAttribute("d", [
        `M${port.x} ${port.y}V${run - bend}`,
        `Q${port.x} ${run} ${port.x + bend} ${run}`,
        `H${lane - bend}`,
        `Q${lane} ${run} ${lane} ${run + bend}`,
        `V${jack.y - 8}`,
        `Q${lane} ${jack.y} ${lane - 8} ${jack.y}`,
        `H${jack.x}`,
      ].join(""));
      boot = plug(jack.right + 1, jack.y, 8, bootWidth(jack.height) - 1);
    } else {
      const entry = jack.top - 4;
      const slack = (entry - panel.bottom) * 0.62;
      path.setAttribute("d", `M${port.x} ${port.y}V${panel.bottom}C${port.x} ${panel.bottom + slack} ${jack.x} ${entry - slack} ${jack.x} ${entry}V${jack.y}`);
      boot = plug(jack.x, jack.top - 1, bootWidth(jack.width), 8);
    }
    cable.replaceChildren(
      path,
      plug(port.x, port.bottom + 1, bootWidth(port.width), 8), connector(port),
      boot, connector(jack),
    );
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
