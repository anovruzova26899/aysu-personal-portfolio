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
    if (
      event.key === "Escape" &&
      menuToggle.getAttribute("aria-expanded") === "true"
    ) {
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

(() => {
  const experience = document.querySelector(".experience-page");

  if (!experience) {
    return;
  }

  const storageKey = "aysu-experience-progress-v1";
  const levelNames = [
    "Education",
    "A Little Context",
    "Academic Interests",
    "Skills",
    "Outside the Classroom",
    "My Past",
    "My Now and Next",
  ];
  const listSizes = {
    story: 3,
    interests: 3,
    skills: 4,
    hobbies: 3,
    past: 2,
    now: 4,
    next: 4,
  };
  const secretNames = ["map", "interests", "after-four"];
  const storyNotes = [
    "My journey with mathematics began long before university. Since childhood, I have been fascinated by numbers, patterns, and the logic behind problems.",
    "I value learning, patience, and personal growth. I believe that every new experience is an opportunity to develop and discover something new.",
    "I enjoy solving problems and sharing knowledge with others. These interests have gradually shaped my academic journey and the person I am becoming.",
  ];
  const pastNotes = [
    "I participated in the Kangaroo Mathematics Competition.",
    "I also participated in the Lütfi Zadeh Olympiad.",
  ];
  const pathwayNotes = {
    now: [
      "I am currently studying Mathematics at ADA University.",
      "Alongside my studies, I work as a mathematics tutor.",
      "I take part in different university events, including workshops.",
      "I am currently exploring new opportunities, developing my skills, and discovering more about my interests. These experiences allow me to share knowledge, exchange ideas, meet new people, and grow both academically and personally.",
    ],
    next: [
      "In the future, I hope to pursue a master's degree in Data Analytics.",
      "I hope to continue exploring the field of IT.",
      "I want to strengthen my knowledge of technology and develop my analytical skills.",
      "I want to discover how data and technology can work together to solve real-world problems.",
    ],
  };

  const status = experience.querySelector("[data-experience-status]");
  const welcome = experience.querySelector("[data-welcome]");
  const hub = experience.querySelector("[data-experience-hub]");
  const finalReveal = experience.querySelector("[data-final-reveal]");
  const resetDialog = experience.querySelector("[data-reset-dialog]");

  const createDefaultState = () => ({
    version: 1,
    started: false,
    screen: "welcome",
    activeLevel: 1,
    completed: Array(7).fill(false),
    explored: {
      education: false,
      story: [],
      interests: [],
      skills: [],
      hobbies: [],
      past: [],
      now: [],
      next: [],
    },
    secrets: [],
  });

  let state;
  let loadNotice = "";

  function setStatus(message) {
    status.textContent = message;
  }

  function canCompleteLevel(level, value = state) {
    const explored = value.explored;

    switch (level) {
      case 1:
        return explored.education;
      case 2:
        return explored.story.length === listSizes.story;
      case 3:
        return explored.interests.length === listSizes.interests;
      case 4:
        return explored.skills.length === listSizes.skills;
      case 5:
        return explored.hobbies.length === listSizes.hobbies;
      case 6:
        return explored.past.length === listSizes.past;
      case 7:
        return explored.now.length === listSizes.now &&
          explored.next.length === listSizes.next;
      default:
        return false;
    }
  }

  function isValidSavedState(value) {
    if (
      !value ||
      typeof value !== "object" ||
      value.version !== 1 ||
      typeof value.started !== "boolean" ||
      !["welcome", "hub", "final"].includes(value.screen) ||
      !Number.isInteger(value.activeLevel) ||
      value.activeLevel < 1 ||
      value.activeLevel > 7 ||
      !Array.isArray(value.completed) ||
      value.completed.length !== 7 ||
      !value.completed.every((item) => typeof item === "boolean") ||
      !value.explored ||
      typeof value.explored.education !== "boolean" ||
      !Array.isArray(value.secrets) ||
      !value.secrets.every((secret) => secretNames.includes(secret))
    ) {
      return false;
    }

    for (const [name, size] of Object.entries(listSizes)) {
      const entries = value.explored[name];
      if (
        !Array.isArray(entries) ||
        entries.some((item) => !Number.isInteger(item) || item < 0 || item >= size) ||
        new Set(entries).size !== entries.length
      ) {
        return false;
      }
    }

    if (
      value.completed.some((complete, index) =>
        complete && !canCompleteLevel(index + 1, value),
      ) ||
      value.completed.some((complete, index) =>
        complete && !value.completed.slice(0, index).every(Boolean),
      ) ||
      value.started !== (value.screen !== "welcome") ||
      (value.screen === "final" && !value.completed.every(Boolean))
    ) {
      return false;
    }

    const firstIncomplete = value.completed.findIndex((complete) => !complete);
    if (firstIncomplete !== -1 && value.activeLevel > firstIncomplete + 1) {
      return false;
    }

    return true;
  }

  function loadSavedState() {
    try {
      const saved = localStorage.getItem(storageKey);
      if (!saved) {
        return createDefaultState();
      }

      let parsed;
      try {
        parsed = JSON.parse(saved);
      } catch {
        loadNotice = "Saved progress could not be read, so this journey has started fresh.";
        return createDefaultState();
      }

      if (!isValidSavedState(parsed)) {
        loadNotice = "Saved progress was incomplete or invalid, so this journey has started fresh.";
        return createDefaultState();
      }

      return parsed;
    } catch {
      loadNotice = "This browser could not access saved progress. The experience will still work for this visit.";
      return createDefaultState();
    }
  }

  state = loadSavedState();

  function saveState() {
    try {
      localStorage.setItem(storageKey, JSON.stringify(state));
      return true;
    } catch {
      setStatus("Progress could not be saved in this browser. You can continue exploring this visit.");
      return false;
    }
  }

  function markExplored(collection, index) {
    if (!state.explored[collection].includes(index)) {
      state.explored[collection].push(index);
    }
  }

  function isLevelAvailable(level) {
    return state.started && state.completed.slice(0, level - 1).every(Boolean);
  }

  function renderProgress() {
    const completedCount = state.completed.filter(Boolean).length;
    const remaining = 7 - completedCount;
    const percentage = ((completedCount / 7) * 100).toFixed(2);

    experience.querySelectorAll("[data-progress-completed]").forEach((item) => {
      item.textContent = String(completedCount);
    });
    experience.querySelectorAll("[data-progress-remaining]").forEach((item) => {
      item.textContent = String(remaining);
    });
    experience.querySelectorAll("[data-progress-percent]").forEach((item) => {
      item.textContent = `${percentage}%`;
    });
    experience.querySelectorAll("[data-progress-meter]").forEach((meter) => {
      meter.setAttribute("aria-valuenow", String(completedCount));
      meter.setAttribute(
        "aria-valuetext",
        `${completedCount} of 7 discoveries complete, ${percentage}%`,
      );
    });
    experience.querySelectorAll("[data-progress-fill]").forEach((fill) => {
      fill.style.width = `${percentage}%`;
    });
  }

  function renderMap() {
    experience.querySelectorAll("[data-map-level]").forEach((button) => {
      const level = Number(button.dataset.mapLevel);
      const complete = state.completed[level - 1];
      const available = isLevelAvailable(level);
      const current = state.screen === "hub" && state.activeLevel === level;
      const number = button.querySelector("span");

      button.disabled = !available;
      button.classList.toggle("is-complete", complete);
      button.classList.toggle("is-current", current);
      button.setAttribute(
        "aria-label",
        `Level ${level}: ${levelNames[level - 1]}, ${complete ? "completed" : available ? "available" : "locked"}`,
      );
      if (current) {
        button.setAttribute("aria-current", "step");
      } else {
        button.removeAttribute("aria-current");
      }
      if (number) {
        number.textContent = complete ? "✓" : String(level).padStart(2, "0");
      }
    });
  }

  function renderAchievements() {
    const badges = Array.from(experience.querySelectorAll("[data-achievement-grid] .achievement-badge"));
    badges.forEach((badge, index) => {
      const unlocked = state.completed[index];
      const name = badge.querySelector("h3").textContent;
      const stateLabel = badge.querySelector(".achievement-state");
      badge.classList.toggle("is-unlocked", unlocked);
      badge.setAttribute("aria-label", `${name}, ${unlocked ? "unlocked" : "locked"}`);
      stateLabel.textContent = unlocked ? "UNLOCKED" : "LOCKED";
    });

    const finalBadges = experience.querySelector("[data-final-badges]");
    finalBadges.replaceChildren(...badges.map((badge) => badge.cloneNode(true)));
  }

  function render() {
    const isWelcome = state.screen === "welcome";
    const isFinal = state.screen === "final";

    welcome.hidden = !isWelcome;
    hub.hidden = isWelcome || isFinal;
    finalReveal.hidden = !isFinal;

    experience.querySelectorAll("[data-level-screen]").forEach((screen) => {
      screen.hidden = state.screen !== "hub" ||
        Number(screen.dataset.levelScreen) !== state.activeLevel;
    });

    experience.querySelectorAll("[data-complete-level]").forEach((button) => {
      const level = Number(button.dataset.completeLevel);
      const completed = state.completed[level - 1];
      button.disabled = !completed && !canCompleteLevel(level);
      button.firstChild.nodeValue = completed
        ? level === 7 ? "See your final reveal " : "Continue to the next discovery "
        : "Complete discovery ";
    });

    experience.querySelector("[data-interest-secret]").hidden =
      state.explored.interests.length !== listSizes.interests;
    experience.querySelector('[data-secret-trigger="after-four"]').hidden =
      state.completed.filter(Boolean).length < 4 ||
      state.secrets.includes("after-four");

    experience.querySelectorAll("[data-secret-trigger]").forEach((button) => {
      const secret = button.dataset.secretTrigger;
      const found = state.secrets.includes(secret);
      button.disabled = found;
      experience.querySelectorAll(`[data-secret-message="${secret}"]`).forEach((message) => {
        message.hidden = !found;
      });
    });

    experience.querySelectorAll("[data-secret-count]").forEach((item) => {
      item.textContent = `${state.secrets.length} / ${secretNames.length}`;
    });

    renderProgress();
    renderMap();
    renderAchievements();
  }

  function persistAndRender(message) {
    const saved = saveState();
    render();
    if (saved && message) {
      setStatus(message);
    }
  }

  function focusCurrentScreen() {
    const target = state.screen === "final"
      ? experience.querySelector("#final-title")
      : experience.querySelector(`[data-level-screen="${state.activeLevel}"] h2`);

    if (target) {
      target.setAttribute("tabindex", "-1");
      target.focus();
    }
  }

  function startJourney() {
    state.started = true;
    state.screen = "hub";
    state.activeLevel = 1;
    persistAndRender("Your first discovery is ready.");
    focusCurrentScreen();
  }

  function selectLevel(level) {
    if (!isLevelAvailable(level)) {
      return;
    }
    state.screen = "hub";
    state.activeLevel = level;
    persistAndRender(
      state.completed[level - 1]
        ? `Revisiting Level ${String(level).padStart(2, "0")}: ${levelNames[level - 1]}.`
        : `Level ${String(level).padStart(2, "0")}: ${levelNames[level - 1]} is ready.`,
    );
    focusCurrentScreen();
  }

  function completeActiveLevel(level) {
    if (level !== state.activeLevel || !canCompleteLevel(level)) {
      return;
    }

    if (!state.completed[level - 1]) {
      state.completed[level - 1] = true;
    }

    if (level === 7) {
      state.screen = "final";
      persistAndRender("All seven discoveries are complete. Aysu's world is unlocked.");
      focusCurrentScreen();
      return;
    }

    state.activeLevel = level + 1;
    persistAndRender(
      `${levelNames[level - 1]} complete. Achievement unlocked: ${
        experience.querySelector(`[data-achievement="${level - 1}"] h3`).textContent
      }.`,
    );
    focusCurrentScreen();
  }

  function revealSecret(secret) {
    if (!secretNames.includes(secret) || state.secrets.includes(secret)) {
      return;
    }
    state.secrets.push(secret);
    persistAndRender("A hidden discovery found. It is a small reward for looking closer.");
  }

  function resetJourney(message) {
    state = createDefaultState();
    const saved = saveState();
    render();
    if (saved) {
      setStatus(message);
    }
  }

  render();
  if (loadNotice) {
    setStatus(loadNotice);
  }

  experience.querySelector("[data-start-exploring]").addEventListener("click", startJourney);
  experience.querySelectorAll("[data-map-level]").forEach((button) => {
    button.addEventListener("click", () => {
      selectLevel(Number(button.dataset.mapLevel));
    });
  });
  experience.querySelectorAll("[data-complete-level]").forEach((button) => {
    button.addEventListener("click", () => {
      completeActiveLevel(Number(button.dataset.completeLevel));
    });
  });

  experience.querySelector("[data-education-reveal]").addEventListener("click", (event) => {
    const button = event.currentTarget;
    const profile = experience.querySelector("[data-education-profile]");
    const expanded = button.getAttribute("aria-expanded") !== "true";
    profile.hidden = !expanded;
    profile.classList.toggle("is-expanded", expanded);
    button.setAttribute("aria-expanded", String(expanded));
    button.querySelector("span").textContent = expanded ? "↑" : "→";

    if (expanded && !state.explored.education) {
      state.explored.education = true;
      persistAndRender("Education timeline explored. Academic Explorer is ready to unlock.");
    }
  });

  experience.querySelectorAll("[data-story-part]").forEach((button) => {
    button.addEventListener("click", () => {
      const index = Number(button.dataset.storyPart);
      experience.querySelectorAll("[data-story-part]").forEach((item) => {
        item.setAttribute("aria-pressed", String(item === button));
      });
      experience.querySelector("[data-story-reveal] p").textContent = storyNotes[index];
      markExplored("story", index);
      persistAndRender("A story chapter revealed. Discover the remaining thoughts to continue.");
    });
  });

  experience.querySelectorAll("[data-interest-path]").forEach((button) => {
    button.addEventListener("click", () => {
      const index = Number(button.dataset.interestPath);
      const open = button.getAttribute("aria-expanded") !== "true";
      button.setAttribute("aria-expanded", String(open));
      button.querySelector(".discovery-path-detail").hidden = !open;
      if (open) {
        markExplored("interests", index);
        persistAndRender("Curiosity path explored. Follow the other paths to complete this discovery.");
      } else {
        persistAndRender();
      }
    });
  });

  experience.querySelectorAll("[data-skill-select]").forEach((button) => {
    button.addEventListener("click", () => {
      const index = Number(button.dataset.skillSelect);
      experience.querySelectorAll("[data-skill-select]").forEach((item) => {
        item.setAttribute("aria-pressed", String(item === button));
      });
      experience.querySelector("[data-skill-placeholder]").hidden = true;
      experience.querySelectorAll("[data-skill-panel]").forEach((panel) => {
        panel.hidden = Number(panel.dataset.skillPanel) !== index;
      });
      markExplored("skills", index);
      persistAndRender("Skill lab opened. Explore the remaining skills to continue.");
    });
  });

  experience.querySelectorAll("[data-challenge-answer]").forEach((button) => {
    button.addEventListener("click", () => {
      const solution = button.nextElementSibling;
      const isExpanded = button.getAttribute("aria-expanded") === "true";
      button.setAttribute("aria-expanded", String(!isExpanded));
      solution.hidden = isExpanded;
      button.textContent = isExpanded ? "Reveal one possible answer" : "Hide the answer";
    });
  });

  experience.querySelectorAll("[data-hobby-frame]").forEach((button) => {
    button.addEventListener("click", () => {
      const index = Number(button.dataset.hobbyFrame);
      const expanded = button.getAttribute("aria-expanded") !== "true";
      button.setAttribute("aria-expanded", String(expanded));
      button.querySelector(".hobby-reveal").hidden = !expanded;
      button.querySelector(".hobby-frame-action").firstChild.nodeValue =
        expanded ? "Close note " : "Reveal ";
      if (expanded) {
        markExplored("hobbies", index);
        persistAndRender("Hobby discovered. Open the remaining frames to continue.");
      } else {
        persistAndRender();
      }
    });
  });

  experience.querySelectorAll("[data-past-point]").forEach((button) => {
    button.addEventListener("click", () => {
      const index = Number(button.dataset.pastPoint);
      experience.querySelectorAll("[data-past-point]").forEach((item) => {
        item.setAttribute("aria-pressed", String(item === button));
      });
      experience.querySelector("[data-past-reveal] p:last-child").textContent = pastNotes[index];
      markExplored("past", index);
      persistAndRender("Timeline point revealed. Explore the other point to complete this discovery.");
    });
  });

  experience.querySelectorAll("[data-path-point]").forEach((button) => {
    button.addEventListener("click", () => {
      const group = button.dataset.pathGroup;
      const index = Number(button.dataset.pathPoint);
      experience.querySelectorAll(`[data-path-group="${group}"]`).forEach((item) => {
        item.setAttribute("aria-pressed", String(item === button));
      });
      experience.querySelector(`[data-path-reveal="${group}"] p`).textContent =
        pathwayNotes[group][index];
      markExplored(group, index);
      persistAndRender(
        group === "next"
          ? "Future ambition revealed. These are goals I hope to pursue."
          : "Present-day discovery revealed. Explore the other points on this path.",
      );
    });
  });

  experience.querySelectorAll("[data-secret-trigger]").forEach((button) => {
    button.addEventListener("click", () => {
      revealSecret(button.dataset.secretTrigger);
    });
  });

  experience.querySelectorAll("[data-open-reset]").forEach((button) => {
    button.addEventListener("click", () => {
      resetDialog.showModal();
    });
  });
  resetDialog.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      event.preventDefault();
      resetDialog.close();
    }
  });
  experience.querySelector("[data-cancel-reset]").addEventListener("click", () => {
    resetDialog.close();
  });
  experience.querySelector("[data-confirm-reset]").addEventListener("click", () => {
    resetDialog.close();
    resetJourney("Journey reset. Your seven discoveries are ready to explore again.");
    experience.querySelector("[data-start-exploring]").focus();
  });
  experience.querySelector("[data-explore-again]").addEventListener("click", () => {
    resetJourney("A fresh journey begins. Start again whenever you are ready.");
    experience.querySelector("[data-start-exploring]").focus();
  });
  experience.querySelector("[data-revisit-journey]").addEventListener("click", () => {
    state.screen = "hub";
    state.activeLevel = 7;
    persistAndRender("All seven discoveries are complete. Choose any map point to revisit it.");
    focusCurrentScreen();
  });
})();

(() => {
  const game = document.querySelector(".math-challenge-page");

  if (!game) {
    return;
  }

  const questions = [
    {
      topic: "ALGEBRA",
      prompt: "If 3x + 5 = 20, find x.",
      expression: "",
      options: ["3", "5", "7", "10"],
      answerIndex: 1,
      explanation: [
        "Start with 3x + 5 = 20.",
        "Subtract 5 from both sides: 3x = 15.",
        "Divide both sides by 3: x = 5.",
        "So option B, 5, is correct. Substitution gives 3(5) + 5 = 20.",
      ],
    },
    {
      topic: "NUMBER PATTERNS",
      prompt: "What is the next number?",
      expression: "2, 4, 8, 16, ...",
      options: ["24", "30", "32", "36"],
      answerIndex: 2,
      explanation: [
        "Compare each term with the one before it: 4 is 2 × 2, 8 is 4 × 2, and 16 is 8 × 2.",
        "The pattern multiplies each term by 2.",
        "Multiply the last term by 2: 16 × 2 = 32.",
        "So option C, 32, is the next number.",
      ],
    },
    {
      topic: "DERIVATIVES",
      prompt: "Find the derivative of:",
      expression: "f(x) = 3x³ − 4x² + 2x − 5",
      options: [
        "9x² − 8x + 2",
        "9x² − 4x + 2",
        "3x² − 8x + 2",
        "9x³ − 8x + 2",
      ],
      answerIndex: 0,
      explanation: [
        "Apply the power rule: the derivative of axⁿ is a·n·xⁿ⁻¹.",
        "The derivative of 3x³ is 9x², and the derivative of −4x² is −8x.",
        "The derivative of 2x is 2. The derivative of the constant −5 is 0.",
        "Combining the terms gives 9x² − 8x + 2, so option A is correct.",
      ],
    },
    {
      topic: "FUNCTIONS",
      prompt: "If f(x) = 2x² − 3, find f(2).",
      expression: "",
      options: ["3", "5", "7", "9"],
      answerIndex: 1,
      explanation: [
        "To find f(2), replace every x in the rule with 2: f(2) = 2(2)² − 3.",
        "Evaluate the exponent first: 2² = 4, so f(2) = 2 × 4 − 3.",
        "Multiply, then subtract: 8 − 3 = 5.",
        "So option B, 5, is correct.",
      ],
    },
    {
      topic: "FUNCTION DOMAINS",
      prompt: "Find the domain of:",
      expression: "f(x) = √(x − 4)",
      options: ["x < 4", "x ≤ 4", "x ≥ 4", "All real numbers"],
      answerIndex: 2,
      explanation: [
        "For a real-valued square root, the expression inside the root must be at least 0.",
        "Set the radicand greater than or equal to 0: x − 4 ≥ 0.",
        "Add 4 to both sides: x ≥ 4.",
        "So option C is correct; every real number from 4 upward is in the domain.",
      ],
    },
    {
      topic: "SYSTEMS OF EQUATIONS",
      prompt: "If x + y = 10 and x − y = 4, find xy.",
      expression: "",
      options: ["16", "21", "24", "28"],
      answerIndex: 1,
      explanation: [
        "Add the equations: (x + y) + (x − y) = 10 + 4. The y terms cancel, giving 2x = 14.",
        "Divide by 2 to get x = 7.",
        "Substitute into x + y = 10: 7 + y = 10, so y = 3.",
        "Multiply the values: xy = 7 × 3 = 21. Option B is correct.",
      ],
    },
    {
      topic: "SEQUENCES",
      prompt: "Given aₙ = 3n + 2, find the fifth term.",
      expression: "",
      options: ["15", "17", "18", "20"],
      answerIndex: 1,
      explanation: [
        "The fifth term means substitute n = 5 into aₙ = 3n + 2.",
        "Calculate: a₅ = 3(5) + 2.",
        "Multiply and add: 15 + 2 = 17.",
        "So option B, 17, is the fifth term.",
      ],
    },
    {
      topic: "LIMITS",
      prompt: "Evaluate:",
      expression: "limₙ→∞ (1 + 1/n)ⁿ",
      options: ["0", "1", "e", "Infinity"],
      answerIndex: 2,
      explanation: [
        "This is a standard limit that defines the mathematical constant e.",
        "As n grows, 1 + 1/n approaches 1, while the exponent n grows without bound.",
        "Together, these changes make the expression approach e, approximately 2.718.",
        "So option C, e, is correct; the limit is finite, not infinity.",
      ],
    },
    {
      topic: "QUADRATIC EQUATIONS",
      prompt: "Find the roots of:",
      expression: "f(x) = x² − 4x + 3",
      options: ["1 and 3", "2 and 3", "−1 and −3", "0 and 3"],
      answerIndex: 0,
      explanation: [
        "Set the function equal to zero: x² − 4x + 3 = 0.",
        "Factor the quadratic: (x − 1)(x − 3) = 0, since the factors multiply to 3 and add to −4.",
        "Set each factor equal to zero: x − 1 = 0 or x − 3 = 0.",
        "The roots are x = 1 and x = 3, so option A is correct.",
      ],
    },
    {
      topic: "MONOTONIC SEQUENCES",
      prompt: "Which statement describes an increasing sequence?",
      expression: "",
      options: [
        "Every term is negative.",
        "Each term is greater than or equal to the previous term.",
        "The sequence is always bounded.",
        "The sequence always converges.",
      ],
      answerIndex: 1,
      explanation: [
        "An increasing sequence is one where each term is at least as large as the term before it.",
        "In symbols, this means aₙ₊₁ ≥ aₙ for every n.",
        "The sequence does not have to be bounded or convergent; for example, 1, 2, 3, ... increases without bound.",
        "So option B gives the definition of an increasing sequence.",
      ],
    },
  ];

  const screenElements = Array.from(game.querySelectorAll("[data-math-screen]"));
  const screens = new Map(
    screenElements.map((screen) => [screen.dataset.mathScreen, screen]),
  );
  const startButton = game.querySelector("[data-math-start]");
  const questionTopic = game.querySelector("[data-question-topic]");
  const questionPrompt = game.querySelector("[data-question-prompt]");
  const questionExpression = game.querySelector("[data-question-expression]");
  const answerOptions = game.querySelector("[data-answer-options]");
  const answerFeedback = game.querySelector("[data-answer-feedback]");
  const answerResult = game.querySelector("[data-answer-result]");
  const answerChoice = game.querySelector("[data-answer-choice]");
  const explanationSteps = game.querySelector("[data-explanation-steps]");
  const nextButton = game.querySelector("[data-next-question]");
  const questionNumber = game.querySelector("[data-question-number]");
  const progressBar = game.querySelector("[data-question-progress]");
  const progressFill = game.querySelector("[data-progress-fill]");
  const progressCaption = game.querySelector(".math-progress-caption");
  const currentScore = game.querySelector("[data-current-score]");
  const correctCount = game.querySelector("[data-correct-count]");
  const resultCategory = game.querySelector("[data-result-category]");
  const resultMessage = game.querySelector("[data-result-message]");
  const finalScore = game.querySelector("[data-final-score]");
  const finalCorrect = game.querySelector("[data-final-correct]");
  const finalIncorrect = game.querySelector("[data-final-incorrect]");
  const finalPercentage = game.querySelector("[data-final-percentage]");
  const reviewList = game.querySelector("[data-review-list]");
  let currentIndex = 0;
  let selectedAnswers = [];

  function focusScreenHeading(name) {
    const screen = screens.get(name);
    const heading =
      screen.querySelector("[data-question-prompt]") ||
      screen.querySelector("h1");

    if (heading) {
      heading.focus({ preventScroll: true });
    }

    screen.scrollIntoView({ block: "start", behavior: "smooth" });
  }

  function showScreen(name) {
    screenElements.forEach((screen) => {
      screen.hidden = screen.dataset.mathScreen !== name;
    });
    focusScreenHeading(name);
  }

  function addExplanation(target, steps) {
    target.replaceChildren();
    steps.forEach((step) => {
      const item = document.createElement("li");
      item.textContent = step;
      target.append(item);
    });
  }

  function getScore() {
    return selectedAnswers.reduce(
      (score, selected, index) =>
        score + (selected === questions[index].answerIndex ? 10 : 0),
      0,
    );
  }

  function updateScoreboard() {
    const score = getScore();
    const totalCorrect = score / 10;

    currentScore.textContent = String(score);
    correctCount.textContent = String(totalCorrect);

    const answered = selectedAnswers.filter((answer) => answer !== null).length;
    const progress = (answered / questions.length) * 100;
    progressBar.setAttribute("aria-valuenow", String(answered));
    progressFill.style.width = `${progress}%`;
    progressCaption.textContent = `Questions answered: ${answered} / ${questions.length}`;
  }

  function renderQuestion() {
    const question = questions[currentIndex];
    questionTopic.textContent = question.topic;
    questionPrompt.textContent = question.prompt;
    questionExpression.textContent = question.expression;
    questionExpression.hidden = !question.expression;
    questionNumber.textContent = `${currentIndex + 1} / ${questions.length}`;
    answerFeedback.hidden = true;
    answerFeedback.classList.remove("is-incorrect");
    nextButton.disabled = true;
    nextButton.innerHTML =
      currentIndex === questions.length - 1
        ? 'See Results <span aria-hidden="true">→</span>'
        : 'Next Question <span aria-hidden="true">→</span>';
    answerOptions.replaceChildren();

    question.options.forEach((option, index) => {
      const button = document.createElement("button");
      const letter = document.createElement("span");
      const value = document.createElement("span");
      const label = String.fromCharCode(65 + index);

      button.className = "math-answer-option";
      button.type = "button";
      button.dataset.answerIndex = String(index);
      button.setAttribute("aria-pressed", "false");
      letter.className = "math-answer-letter";
      letter.textContent = label;
      letter.setAttribute("aria-hidden", "true");
      value.textContent = option;
      button.append(letter, value);
      button.addEventListener("click", () => selectAnswer(index));
      answerOptions.append(button);
    });

    updateScoreboard();
  }

  function selectAnswer(index) {
    if (selectedAnswers[currentIndex] !== null) {
      return;
    }

    const question = questions[currentIndex];
    const isCorrect = index === question.answerIndex;
    selectedAnswers[currentIndex] = index;

    answerOptions.querySelectorAll(".math-answer-option").forEach((button) => {
      const optionIndex = Number(button.dataset.answerIndex);
      button.disabled = true;
      button.setAttribute("aria-pressed", String(optionIndex === index));

      if (optionIndex === question.answerIndex) {
        button.classList.add("is-correct");
      } else if (optionIndex === index) {
        button.classList.add("is-incorrect");
      }
    });

    answerFeedback.classList.toggle("is-incorrect", !isCorrect);
    answerResult.textContent = isCorrect
      ? "Correct — 10 points earned."
      : `Not quite — the correct answer is ${String.fromCharCode(65 + question.answerIndex)}.`;
    answerChoice.textContent = `You chose ${String.fromCharCode(65 + index)}) ${question.options[index]}.`;
    addExplanation(explanationSteps, question.explanation);
    answerFeedback.hidden = false;
    nextButton.disabled = false;
    updateScoreboard();
    answerResult.focus({ preventScroll: true });
  }

  function getResult(score) {
    if (score >= 90) {
      return {
        category: "Outstanding!",
        message:
          "You worked through the questions with exceptional accuracy. Keep exploring the patterns behind each solution.",
      };
    }
    if (score >= 70) {
      return {
        category: "Great Job!",
        message:
          "A strong result. Reviewing the challenging questions can deepen your understanding even further.",
      };
    }
    if (score >= 50) {
      return {
        category: "Good Effort!",
        message:
          "A thoughtful start. Read through the explanations, then try another round at your own pace.",
      };
    }
    return {
      category: "Keep Practicing!",
      message:
        "Every challenge is a chance to learn. Review the steps, then play again whenever you are ready.",
    };
  }

  function showResults() {
    const score = getScore();
    const totalCorrect = score / 10;
    const result = getResult(score);

    resultCategory.textContent = result.category;
    resultMessage.textContent = result.message;
    finalScore.textContent = String(score);
    finalCorrect.textContent = `${totalCorrect} / ${questions.length}`;
    finalIncorrect.textContent = String(questions.length - totalCorrect);
    finalPercentage.textContent = `${Math.round((totalCorrect / questions.length) * 100)}%`;
    showScreen("results");
  }

  function createReviewItem(question, index) {
    const selectedIndex = selectedAnswers[index];
    const isCorrect = selectedIndex === question.answerIndex;
    const item = document.createElement("article");
    const header = document.createElement("div");
    const number = document.createElement("span");
    const status = document.createElement("strong");
    const prompt = document.createElement("h2");
    const answers = document.createElement("dl");
    const selectedTerm = document.createElement("dt");
    const selectedValue = document.createElement("dd");
    const correctTerm = document.createElement("dt");
    const correctValue = document.createElement("dd");
    const explanation = document.createElement("div");
    const explanationHeading = document.createElement("h3");
    const steps = document.createElement("ol");

    item.className = `math-review-item ${isCorrect ? "is-correct" : "is-incorrect"}`;
    header.className = "math-review-item-header";
    number.textContent = `QUESTION ${String(index + 1).padStart(2, "0")} · ${question.topic}`;
    status.textContent = isCorrect ? "Correct" : "Incorrect";
    header.append(number, status);
    prompt.textContent = question.prompt;
    answers.className = "math-review-answers";
    selectedTerm.textContent = "Your answer";
    selectedValue.textContent = `${String.fromCharCode(65 + selectedIndex)}) ${question.options[selectedIndex]}`;
    correctTerm.textContent = "Correct answer";
    correctValue.textContent = `${String.fromCharCode(65 + question.answerIndex)}) ${question.options[question.answerIndex]}`;
    answers.append(selectedTerm, selectedValue, correctTerm, correctValue);
    explanation.className = "math-explanation math-review-explanation";
    explanationHeading.textContent = "How to solve it";
    explanation.append(explanationHeading, steps);
    addExplanation(steps, question.explanation);

    item.append(header, prompt);
    if (question.expression) {
      const expression = document.createElement("p");
      expression.className = "math-review-expression";
      expression.textContent = question.expression;
      item.append(expression);
    }
    item.append(answers, explanation);
    return item;
  }

  function renderReview() {
    reviewList.replaceChildren();
    questions.forEach((question, index) => {
      reviewList.append(createReviewItem(question, index));
    });
  }

  startButton.addEventListener("click", () => {
    currentIndex = 0;
    selectedAnswers = Array(questions.length).fill(null);
    renderQuestion();
    showScreen("question");
  });

  nextButton.addEventListener("click", () => {
    if (selectedAnswers[currentIndex] === null) {
      return;
    }

    if (currentIndex === questions.length - 1) {
      showResults();
      return;
    }

    currentIndex += 1;
    renderQuestion();
    focusScreenHeading("question");
  });

  game.querySelector("[data-review-answers]").addEventListener("click", () => {
    renderReview();
    showScreen("review");
  });

  game.querySelector("[data-back-to-results]").addEventListener("click", () => {
    showScreen("results");
  });

  game.querySelectorAll("[data-play-again]").forEach((button) => {
    button.addEventListener("click", () => {
      currentIndex = 0;
      selectedAnswers = Array(questions.length).fill(null);
      renderQuestion();
      showScreen("question");
    });
  });
})();
