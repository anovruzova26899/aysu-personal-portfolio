document.documentElement.classList.add("js-ready");

const menuToggle = document.querySelector(".menu-toggle");
const navigation = document.querySelector("#primary-navigation");

if (menuToggle && navigation) {
  const closeMenu = () => {
    menuToggle.setAttribute("aria-expanded", "false");
    navigation.classList.remove("is-open");
  };

  menuToggle.addEventListener("click", () => {
    const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!isExpanded));
    navigation.classList.toggle("is-open", !isExpanded);
  });

  navigation.addEventListener("click", (event) => {
    if (event.target instanceof Element && event.target.closest("a")) {
      closeMenu();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeMenu();
      menuToggle.focus();
    }
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 420) {
      closeMenu();
    }
  });
}

const profileImage = document.querySelector(".portrait-image");
const portraitFrame = document.querySelector(".portrait-frame");

if (profileImage && portraitFrame) {
  const showProfilePhoto = () => portraitFrame.classList.add("has-photo");
  profileImage.addEventListener("load", showProfilePhoto, { once: true });

  if (profileImage.complete && profileImage.naturalWidth > 0) {
    showProfilePhoto();
  }
}

const yearLabel = document.querySelector("#current-year");

if (yearLabel) {
  yearLabel.textContent = String(new Date().getFullYear());
}

const timelineButtons = document.querySelectorAll("[data-timeline-button]");
const timelinePanels = document.querySelectorAll("[data-timeline-panel]");

timelineButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const activePanelId = button.getAttribute("aria-controls");

    timelineButtons.forEach((timelineButton) => {
      timelineButton.setAttribute(
        "aria-pressed",
        String(timelineButton === button),
      );
    });

    timelinePanels.forEach((panel) => {
      panel.hidden = panel.id !== activePanelId;
    });
  });
});
