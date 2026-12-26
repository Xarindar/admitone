const menuToggle = document.querySelector(".menu-toggle");
const navLinks = document.querySelector(".nav-links");
const navItems = document.querySelectorAll(".nav-links a");
const siteHeader = document.querySelector(".site-header");

function setMenu(open) {
  document.body.classList.toggle("menu-open", open);
  navLinks?.classList.toggle("is-open", open);
  menuToggle?.setAttribute("aria-expanded", String(open));
  menuToggle?.setAttribute("aria-label", open ? "Close" : "Menu");
}

menuToggle?.addEventListener("click", () => {
  setMenu(!navLinks?.classList.contains("is-open"));
});

navItems.forEach((item) => {
  item.addEventListener("click", () => setMenu(false));
});

window.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && navLinks?.classList.contains("is-open")) {
    setMenu(false);
    menuToggle.focus();
  }
});

function closeOutsideMenu(event) {
  if (navLinks?.classList.contains("is-open") && !siteHeader.contains(event.target)) {
    setMenu(false);
  }
}

document.addEventListener("click", closeOutsideMenu);
document.addEventListener("focusin", closeOutsideMenu);
window.matchMedia("(min-width: 981px)").addEventListener("change", () => setMenu(false));

function updateHeaderScrollState() {
  siteHeader?.classList.toggle("is-scrolled", window.scrollY > 12);
}

updateHeaderScrollState();
window.addEventListener("scroll", updateHeaderScrollState, { passive: true });

const inquiry = document.querySelector(".contact-form");
const topic = inquiry?.querySelector(".inquiry-topic");
if (topic) {
  const label = topic.querySelector("span");
  function setTopic(name) {
    topic.hidden = !name;
    label.textContent = name;
  }
  document.querySelectorAll('a[href="#contact"]').forEach((link) => {
    link.addEventListener("click", () => {
      const tier = link.closest(".tier-ticket")?.querySelector("h3");
      setTopic(tier?.textContent || (link.closest(".showrunner") ? "Showrunner" : ""));
    });
  });
  topic.querySelector("button").addEventListener("click", () => {
    setTopic("");
    inquiry.elements.name.focus({ preventScroll: true });
  });
}

inquiry?.addEventListener("submit", (event) => {
  event.preventDefault();
  const form = new FormData(inquiry);
  const body = [form.get("message"), "", form.get("name"), form.get("email")].join("\r\n");
  const selection = topic?.querySelector("span").textContent || inquiry.dataset.topic;
  const subject = selection ? `Website inquiry — ${selection}` : "Website inquiry";
  window.location.href = `${inquiry.action}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
});

function setupCaseStudies() {
  const dialog = document.querySelector(".case-study-dialog");
  if (!dialog) return;

  const mount = dialog.querySelector(".case-study-mount");
  const visit = dialog.querySelector(".case-study-visit");

  document.querySelectorAll("[data-case-study]").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const template = document.getElementById("case-study-" + trigger.dataset.caseStudy);
      if (!template) return;

      mount.replaceChildren(template.content.cloneNode(true));
      mount.querySelector("[data-case-study-title]").id = "case-study-title";
      const liveLink = trigger.closest(".project-card").querySelector(".project-live");
      visit.hidden = !liveLink;
      if (liveLink) visit.href = liveLink.href;

      const routes = mount.querySelectorAll(".jazzr-switch button");
      routes.forEach((button) => {
        button.addEventListener("click", () => {
          routes.forEach((option) => {
            const selected = option === button;
            option.setAttribute("aria-pressed", String(selected));
            document.getElementById(option.getAttribute("aria-controls")).hidden = !selected;
          });
        });
      });

      dialog.showModal();
      dialog.scrollTop = 0;
    });
  });

  dialog.querySelector(".case-study-back").addEventListener("click", () => dialog.close());
  dialog.addEventListener("close", () => mount.replaceChildren());
}

setupCaseStudies();
