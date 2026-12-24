(() => {
  const config = window.ADMIT_ONE_BLOG_CONFIG;
  if (!config || location.origin !== "https://admitonedesign.com") return;

  const mobile = matchMedia("(max-width: 720px)");
  const fallbackEmail = document.querySelector(".footer-email").textContent.trim();
  const sign = document.querySelector(".marquee-sign");
  const lines = [...document.querySelectorAll(".marquee-line-text")];
  const button = sign?.querySelector(".button");
  const kicker = sign?.querySelector(".marquee-kicker");
  const description = document.querySelector('meta[name="description"]');
  const initial = {
    title: document.title, description: description?.content,
    lines: lines.map(line => line.textContent), copy: kicker?.textContent,
    label: button?.textContent, href: button?.getAttribute("href")
  };

  function updateContact(address) {
    const email = /^[^\s@?&#]+@[^\s@?&#]+\.[^\s@?&#]+$/.test(address) &&
      !address.endsWith("@example.com") ? address : fallbackEmail;
    document.querySelectorAll('a[href^="mailto:"], form[action^="mailto:"]').forEach(node => {
      const key = node.tagName === "FORM" ? "action" : "href";
      const url = node[key];
      if (url.split("?")[0] === "mailto:" + node.textContent.trim()) node.textContent = email;
      node[key] = url.replace(/^mailto:[^?]+/, () => "mailto:" + email);
    });
  }

  function splitHeading(text) {
    if (!text) return initial.lines;
    const spaces = [...text.matchAll(/\s+/g)].map(match => match.index);
    if (!spaces.length) return [text, ""];
    const distance = index => Math.abs(text.length / 2 - index);
    const cut = spaces.reduce((a, b) => distance(a) < distance(b) ? a : b);
    return [text.slice(0, cut), text.slice(cut).trim()];
  }

  function fitLines() {
    lines.forEach(line => {
      line.style.fontSize = "";
      const width = line.parentElement.clientWidth;
      if (width && line.scrollWidth > width) {
        line.style.fontSize = parseFloat(getComputedStyle(line).fontSize) * width / line.scrollWidth + "px";
      }
    });
  }

  function updateHome(hero, seo) {
    document.title = seo.title || initial.title;
    description.content = seo.description || initial.description;
    const heading = splitHeading(hero.heading?.trim());
    lines.forEach((line, i) => { line.textContent = heading[i]; });
    fitLines();
    const shell = document.querySelector(".hero-shell");
    // The red plaque has space for a short label. Give longer copy its own row.
    shell.querySelector(".hero-copy")?.remove();
    kicker.textContent = initial.copy;
    if (hero.copy?.length > 22) {
      const copy = document.createElement("p");
      copy.className = "hero-copy";
      copy.textContent = hero.copy;
      shell.append(copy);
    } else if (hero.copy) {
      kicker.textContent = hero.copy;
    }
    button.textContent = hero.ctaLabel || initial.label;
    button.href = initial.href;
    if (hero.ctaHref && URL.canParse(hero.ctaHref, location.href)) {
      const url = new URL(hero.ctaHref, location.href);
      if (["https:", "http:", "mailto:", "tel:"].includes(url.protocol)) button.href = url.href;
    }

    document.querySelector(".hero-photos")?.remove();
    const photos = document.createElement("div");
    photos.className = "hero-photos";
    for (const image of hero.images || []) {
      if (!/^https:\/\//i.test(image.url)) continue;
      const photo = new Image();
      photo.loading = "lazy";
      photo.alt = image.alt || "";
      photo.src = image.url;
      photos.append(photo);
    }
    if (photos.childElementCount) shell.append(photos);
  }

  // The default Showrunner site exposes one page. Only contact details are shared.
  fetch(new URL("content/studio?page=home", config.apiBaseUrl), {
    headers: { "X-Showrunner-Key": config.publishableKey }
  }).then(async response => {
    if (!response.ok) return;
    const { data } = await response.json();
    if (data?.pageId !== "home" || !Array.isArray(data.blocks)) return;
    function payload(id) {
      const block = data.blocks.find(item => item.id === id);
      return (mobile.matches && block?.mobilePayload) || block?.payload || {};
    }
    function render() {
      const business = (mobile.matches && data.mobileBusiness) || data.business;
      if (data.businessConfigured) updateContact(business?.email);
      if (sign && data.blocks.length) updateHome(payload("home-hero"), payload("home-seo"));
    }
    render();
    mobile.addEventListener("change", render);
    if (sign && data.blocks.some(block => block.id === "home-hero")) {
      new ResizeObserver(fitLines).observe(sign);
      document.fonts.ready.then(fitLines);
    }
  }).catch(() => {
    console.warn("Showrunner content unavailable. Using the built-in site content.");
  });
})();
