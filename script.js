
const submarine = document.getElementById("submarine");
const gameContainer = document.getElementById("game-container");

const buttons = {
  up: document.getElementById("up-button"),
  down: document.getElementById("down-button"),
  left: document.getElementById("left-button"),
  right: document.getElementById("right-button")
};

if (!submarine || !gameContainer) {
  console.error("Game elements not found. Check the HTML IDs.");
} else {

  let submarineX = 0;
  let submarineY = 0;

  const moveSpeed = 4;
  const keysPressed = new Set();
  const touchDirections = new Set();

  const keyMap = {
    ArrowUp: "up",
    ArrowDown: "down",
    ArrowLeft: "left",
    ArrowRight: "right",
    KeyW: "up",
    KeyS: "down",
    KeyA: "left",
    KeyD: "right"
  };

  gameContainer.tabIndex = 0;

  gameContainer.addEventListener("pointerdown", () => {
    gameContainer.focus({ preventScroll: true });
  });

  // Keyboard controls
  document.addEventListener("keydown", (event) => {
    const direction = keyMap[event.code];

    if (!direction) return;

    event.preventDefault();
    keysPressed.add(direction);
  }, true);

  document.addEventListener("keyup", (event) => {
    const direction = keyMap[event.code];

    if (!direction) return;

    event.preventDefault();
    keysPressed.delete(direction);
  }, true);

  window.addEventListener("blur", () => {
    keysPressed.clear();
    touchDirections.clear();
  });

  // Phone touch controls
  function setupTouchButton(button, direction) {
    if (!button) return;

    button.addEventListener("pointerdown", (event) => {
      event.preventDefault();
      touchDirections.add(direction);
      button.setPointerCapture(event.pointerId);
    });

    function releaseButton(event) {
      event.preventDefault();
      touchDirections.delete(direction);
    }

    button.addEventListener("pointerup", releaseButton);
    button.addEventListener("pointercancel", releaseButton);

    button.addEventListener("lostpointercapture", () => {
      touchDirections.delete(direction);
    });
  }

  setupTouchButton(buttons.up, "up");
  setupTouchButton(buttons.down, "down");
  setupTouchButton(buttons.left, "left");
  setupTouchButton(buttons.right, "right");

  // Submarine movement
  function moveSubmarine() {
    let horizontal = 0;
    let vertical = 0;

    if (keysPressed.has("left") || touchDirections.has("left")) {
      horizontal--;
    }

    if (keysPressed.has("right") || touchDirections.has("right")) {
      horizontal++;
    }

    if (keysPressed.has("up") || touchDirections.has("up")) {
      vertical--;
    }

    if (keysPressed.has("down") || touchDirections.has("down")) {
      vertical++;
    }

    if (horizontal && vertical) {
      horizontal *= Math.SQRT1_2;
      vertical *= Math.SQRT1_2;
    }

    submarineX += horizontal * moveSpeed;
    submarineY += vertical * moveSpeed;

    const bounds = gameContainer.getBoundingClientRect();

    const maxX = (bounds.width - submarine.offsetWidth) / 2;
    const maxY = (bounds.height - submarine.offsetHeight) / 2;

    submarineX = Math.max(-maxX, Math.min(maxX, submarineX));
    submarineY = Math.max(-maxY, Math.min(maxY, submarineY));

    submarine.style.left = `calc(50% + ${submarineX}px)`;
    submarine.style.top = `calc(57% + ${submarineY}px)`;
  }

  function gameLoop() {
    moveSubmarine();
    requestAnimationFrame(gameLoop);
  }

  gameLoop();
}
