// Draws each patch cable from its port to its outlet, using their real positions.
// Without JavaScript the patched ports keep their colour and the outlets stay plain links.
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
  const panel = box(patch.querySelector(".hub-panel"));
  const cables = [...patch.querySelectorAll(".hub-cable")];

  cables.forEach((cable, index) => {
    const color = cable.dataset.color;
    const port = box(patch.querySelector(`.hub-port.${color} .hub-jack`));
    const outlet = box(patch.querySelector(`.hub-outlet.${color}`));
    const slot = box(patch.querySelector(`.hub-outlet.${color} .hub-slot`));
    const path = document.createElementNS(SVG, "path");
    const bootWidth = (width) => Math.min(width * 0.55, 18);
    // At the outlet the connector sits outside the edge with its tip in the slot.
    let connector;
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
        `V${slot.y - 8}`,
        `Q${lane} ${slot.y} ${lane - 8} ${slot.y}`,
        `H${slot.right}`,
      ].join(""));
      connector = plug(slot.right - 1, slot.y, 11, slot.height - 4);
    } else {
      const entry = slot.top - 18;
      const slack = (entry - panel.bottom) * 0.62;
      path.setAttribute("d", `M${port.x} ${port.y}V${panel.bottom}C${port.x} ${panel.bottom + slack} ${slot.x} ${entry - slack} ${slot.x} ${entry}V${slot.top}`);
      connector = plug(slot.x, slot.top - 6, slot.width - 4, 20);
      boot = plug(slot.x, slot.top - 19, bootWidth(slot.width), 8);
    }
    cable.replaceChildren(...[
      path,
      // At the panel the connector fills the jack, leaving a thin dark rim.
      plug(port.x, port.bottom + 1, bootWidth(port.width), 8),
      plug(port.x, port.y, port.width - 4, port.height - 4),
      boot,
      connector,
    ].filter(Boolean));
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
