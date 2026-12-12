const lines = [
  "I'm a young web developer. 💫",
  "I am a front-end developer. 🏝️",
  "I strive to create the best. 👑",
  "Interest in game development. 🎮",
  "I'm learning. 📚"
];

const typedEl = document.getElementById("typed");
let lineIndex = 0;
let charIndex = 0;
let deleting = false;

function type() {
  const chars = Array.from(lines[lineIndex]);

  if (!deleting) {
    charIndex++;
    typedEl.textContent = chars.slice(0, charIndex).join("");

    if (charIndex === chars.length) {
      deleting = true;
      setTimeout(type, 1500);
      return;
    }
    setTimeout(type, 80);
  } else {
    charIndex--;
    typedEl.textContent = chars.slice(0, charIndex).join("");

    if (charIndex === 0) {
      deleting = false;
      lineIndex = (lineIndex + 1) % lines.length;
      setTimeout(type, 400);
      return;
    }
    setTimeout(type, 40);
  }
}

if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  typedEl.textContent = lines[0];
} else {
  typedEl.textContent = "";
  type();
}
