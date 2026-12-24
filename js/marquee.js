// Top and bottom own the corner lamps. The side strips fill the space between.
const marqueeLights = new ResizeObserver((entries) => {
  for (const { target, contentRect } of entries) {
    const { width, height } = contentRect;
    const diameter = Math.min(width, height);
    if (!diameter) continue;

    const length = Math.max(width, height);
    const gaps = Math.round((length - diameter) / (2.1 * diameter));
    const count = Math.max(0, width > height ? gaps + 1 : gaps - 1);
    while (target.childElementCount > count) {
      target.lastElementChild.remove();
    }
    while (target.childElementCount < count) {
      const bulb = document.createElement("span");
      bulb.className = "marquee-bulb";
      target.append(bulb);
    }
  }
});

document.querySelectorAll(".bulb-strip").forEach((strip) => marqueeLights.observe(strip));
