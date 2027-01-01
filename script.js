document.documentElement.classList.add("js");

const main = document.querySelector("main");
const loadingMessage = document.querySelector(".loading-message");
const sectionSlots = [...document.querySelectorAll("[data-section]")];

async function loadSections() {
  await Promise.all(sectionSlots.map(async (slot) => {
    const sectionName = slot.dataset.section;
    const response = await fetch(`sections/${sectionName}/section.html`);

    if (!response.ok) {
      throw new Error(`Could not load the ${sectionName} section (${response.status}).`);
    }

    slot.innerHTML = await response.text();
  }));
}

function initializeReveals() {
  const revealElements = document.querySelectorAll("[data-reveal]");

  if (!("IntersectionObserver" in window)) {
    revealElements.forEach((element) => element.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver((entries, currentObserver) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        currentObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  revealElements.forEach((element) => observer.observe(element));
}

const menuToggle = document.querySelector(".menu-toggle");
const navigation = document.querySelector("#primary-navigation");

function closeNavigation() {
  menuToggle.setAttribute("aria-expanded", "false");
  menuToggle.setAttribute("aria-label", "Open navigation menu");
  navigation.classList.remove("is-open");
}

menuToggle.addEventListener("click", () => {
  const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isExpanded));
  menuToggle.setAttribute("aria-label", isExpanded ? "Open navigation menu" : "Close navigation menu");
  navigation.classList.toggle("is-open", !isExpanded);
});

navigation.addEventListener("click", (event) => {
  if (event.target.closest("a")) {
    closeNavigation();
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeNavigation();
  }
});

loadSections()
  .then(() => {
    loadingMessage.hidden = true;
    main.setAttribute("aria-busy", "false");
    initializeReveals();
  })
  .catch((error) => {
    main.setAttribute("aria-busy", "false");
    loadingMessage.textContent = "Portfolio sections could not be loaded. Start a local web server as described in README.md, then refresh this page.";
    console.error("Portfolio section loading failed.", error);
  });
