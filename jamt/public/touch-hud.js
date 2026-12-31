(() => {
  const storageKey = "jamt-touch-hud-v1";
  const controlNames = ["move", "look", "action"];
  const style = document.createElement("style");
  style.textContent = `
    @media (pointer: coarse), (max-width: 900px) {
      #fp [data-hud-control="look"] {
        position: absolute;
        z-index: 4;
        top: 57%;
        right: clamp(74px, 15vw, 132px);
        display: grid;
        place-items: center;
        width: min(72px, 18vh);
        height: min(72px, 18vh);
        border: 1px solid #a4fff044;
        border-radius: 50%;
        color: #d4fff4a8;
        background: radial-gradient(circle, #0d30363d 0 48%, #00161a12 50% 100%);
        font: bold 10px monospace;
        letter-spacing: .12em;
        pointer-events: none;
        transform: translateY(-50%);
      }
      #fp [data-hud-control="look"]::before,
      #fp [data-hud-control="look"]::after {
        position: absolute;
        content: "";
        border: 1px solid #a4fff055;
        border-radius: 50%;
        pointer-events: none;
      }
      #fp [data-hud-control="look"]::before {
        width: 56%;
        height: 56%;
      }
      #fp [data-hud-control="look"]::after {
        width: 38%;
        height: 38%;
        border-color: #c5fff6;
        background: radial-gradient(circle at 35% 30%, #adfff0, #238f87 48%, #07383e);
        box-shadow: 0 2px 8px #0009, 0 0 12px #84fff055;
      }
      #fp .hud-layout-toggle {
        position: absolute;
        z-index: 7;
        top: max(54px, calc(env(safe-area-inset-top) + 46px));
        right: max(12px, env(safe-area-inset-right));
        display: block;
        margin: 0;
        padding: 8px 10px;
        border-radius: 10px;
        font-size: 11px;
      }
      #fp .hud-editor {
        position: absolute;
        z-index: 20;
        top: max(54px, calc(env(safe-area-inset-top) + 46px));
        left: 50%;
        display: flex;
        align-items: center;
        gap: 7px;
        padding: 7px;
        border: 1px solid #a4fff055;
        border-radius: 12px;
        background: #041216ef;
        box-shadow: 0 8px 28px #0009;
        transform: translateX(-50%);
      }
      #fp .hud-editor[hidden] {
        display: none !important;
      }
      #fp .hud-editor span {
        padding: 0 5px;
        color: #b7d1ce;
        font: 10px monospace;
        letter-spacing: .1em;
        white-space: nowrap;
      }
      #fp .hud-editor button {
        margin: 0;
        padding: 8px 10px;
        font-size: 11px;
      }
      #fp.hud-editing [data-hud-control] {
        z-index: 10;
        outline: 1px dashed #b6fff1;
        outline-offset: 3px;
        cursor: grab;
        pointer-events: auto;
        touch-action: none;
      }
      #fp.hud-editing [data-hud-control="look"] {
        transform: none;
      }
      #fp.hud-editing [data-hud-control]:active {
        cursor: grabbing;
      }
    }
    @media (min-width: 761px) and (max-width: 900px) {
      #fp #stick {
        display: block;
        top: auto;
        left: clamp(58px, 8vw, 82px);
        bottom: max(50px, 10vh);
        width: min(108px, 25vh);
        height: min(108px, 25vh);
        transform: none;
      }
      #fp .mouse,
      #fp .keys {
        display: none;
      }
    }
    @media (pointer: fine) and (min-width: 901px) {
      #fp .hud-layout-toggle,
      #fp .hud-editor,
      #fp [data-hud-control="look"] {
        display: none !important;
      }
    }
  `;
  document.head.append(style);

  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const states = new WeakMap();
  let activeDrag = null;

  function readLayout() {
    try {
      const value = JSON.parse(localStorage.getItem(storageKey) || "null");
      if (!value || typeof value !== "object") return {};
      return Object.fromEntries(
        Object.entries(value).filter(
          ([name, point]) =>
            controlNames.includes(name) &&
            point &&
            Number.isFinite(point.x) &&
            Number.isFinite(point.y),
        ),
      );
    } catch (error) {
      console.error("Could not load the saved touch HUD layout.", error);
      return {};
    }
  }

  function setPosition(root, name, element, point) {
    const bounds = root.getBoundingClientRect();
    const rect = element.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;

    const maxX = Math.max(0, bounds.width - rect.width);
    const maxY = Math.max(0, bounds.height - rect.height);
    const left = clamp(point.x * bounds.width, 0, maxX);
    const top = clamp(point.y * bounds.height, 0, maxY);
    element.style.position = name === "action" ? "fixed" : "absolute";
    element.style.left = `${(left / bounds.width) * 100}%`;
    element.style.top = `${(top / bounds.height) * 100}%`;
    element.style.right = "auto";
    element.style.bottom = "auto";
    element.style.transform = "none";
  }

  function getLayout(root, state) {
    const bounds = root.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return {};
    return Object.fromEntries(
      Object.entries(state.elements).map(([name, element]) => {
        const rect = element.getBoundingClientRect();
        return [
          name,
          {
            x: clamp((rect.left - bounds.left) / bounds.width, 0, 1),
            y: clamp((rect.top - bounds.top) / bounds.height, 0, 1),
          },
        ];
      }),
    );
  }

  function saveLayout(root, state) {
    try {
      localStorage.setItem(storageKey, JSON.stringify(getLayout(root, state)));
      state.resetToDefault = false;
      state.status.textContent = "LAYOUT SAVED";
    } catch (error) {
      console.error("Could not save the touch HUD layout.", error);
      state.status.textContent = "COULD NOT SAVE LAYOUT";
    }
  }

  function initialize(root) {
    const stick = root.querySelector("#stick");
    const action = root.querySelector(".act");
    if (!stick || !action) return;

    let state = states.get(root);
    const controlsChanged =
      !state || state.elements.move !== stick || state.elements.action !== action;
    if (!state) {
      stick.dataset.hudControl = "move";
      stick.setAttribute("aria-label", "Move control");
      action.dataset.hudControl = "action";
      action.setAttribute("aria-label", "Interact");

      const look = document.createElement("div");
      look.dataset.hudControl = "look";
      look.setAttribute("aria-label", "Look control. Drag here to look around.");
      look.textContent = "LOOK";

      const toggle = document.createElement("button");
      toggle.type = "button";
      toggle.className = "hud-layout-toggle";
      toggle.textContent = "Arrange HUD";
      toggle.setAttribute("aria-pressed", "false");

      const editor = document.createElement("div");
      editor.className = "hud-editor";
      editor.hidden = true;

      const status = document.createElement("span");
      status.textContent = "DRAG CONTROLS TO MOVE";

      const reset = document.createElement("button");
      reset.type = "button";
      reset.textContent = "Reset";

      const done = document.createElement("button");
      done.type = "button";
      done.textContent = "Done";

      editor.append(status, reset, done);
      state = {
        elements: { move: stick, look, action },
        editor,
        look,
        status,
        toggle,
        layoutApplied: false,
        resetToDefault: false,
      };
      states.set(root, state);

      toggle.addEventListener("click", () => {
        const editing = !root.classList.contains("hud-editing");
        root.classList.toggle("hud-editing", editing);
        editor.hidden = !editing;
        toggle.setAttribute("aria-pressed", String(editing));
        if (!editing && state.resetToDefault) {
          state.resetToDefault = false;
        } else if (!editing) {
          saveLayout(root, state);
        }
      });

      done.addEventListener("click", () => toggle.click());

      reset.addEventListener("click", () => {
        try {
          localStorage.removeItem(storageKey);
          state.resetToDefault = true;
          Object.values(state.elements).forEach((element) => {
            for (const property of ["position", "left", "top", "right", "bottom", "transform"]) {
              element.style.removeProperty(property);
            }
          });
          state.status.textContent = "DEFAULT LAYOUT RESTORED";
        } catch (error) {
          console.error("Could not reset the touch HUD layout.", error);
          state.status.textContent = "COULD NOT RESET LAYOUT";
        }
      });
    } else {
      state.elements.move = stick;
      state.elements.action = action;
    }

    if (!state.look.isConnected) root.append(state.look);
    if (!state.editor.isConnected) root.append(state.editor);
    if (!state.toggle.isConnected) root.append(state.toggle);

    if (controlsChanged || !state.layoutApplied) {
      for (const [name, point] of Object.entries(readLayout())) {
        const element = state.elements[name];
        if (element && point) setPosition(root, name, element, point);
      }
      state.layoutApplied = true;
    }
  }

  document.addEventListener(
    "pointerdown",
    (event) => {
      const root = event.target.closest?.("#fp");
      if (!root?.classList.contains("hud-editing")) return;
      if (event.target.closest(".hud-editor, .hud-layout-toggle")) return;

      const state = states.get(root);
      const control = event.target.closest("[data-hud-control]");
      if (!state || !control) {
        event.preventDefault();
        event.stopPropagation();
        return;
      }

      const name = Object.keys(state.elements).find((key) => state.elements[key] === control);
      if (!name) return;
      event.preventDefault();
      event.stopPropagation();

      const bounds = root.getBoundingClientRect();
      const rect = control.getBoundingClientRect();
      activeDrag = {
        element: control,
        field: root,
        name,
        pointerId: event.pointerId,
        offsetX: event.clientX - rect.left,
        offsetY: event.clientY - rect.top,
        state,
      };
      try {
        root.setPointerCapture(event.pointerId);
      } catch {
        activeDrag = null;
        state.status.textContent = "COULD NOT MOVE CONTROL";
        return;
      }
      setPosition(root, name, control, {
        x: (rect.left - bounds.left) / bounds.width,
        y: (rect.top - bounds.top) / bounds.height,
      });
    },
    true,
  );

  window.addEventListener(
    "pointermove",
    (event) => {
      if (!activeDrag || event.pointerId !== activeDrag.pointerId) return;
      const { element, field, name, offsetX, offsetY } = activeDrag;
      event.preventDefault();
      event.stopPropagation();

      const bounds = field.getBoundingClientRect();
      const point = {
        x: clamp((event.clientX - bounds.left - offsetX) / bounds.width, 0, 1),
        y: clamp((event.clientY - bounds.top - offsetY) / bounds.height, 0, 1),
      };
      setPosition(field, name, element, point);
    },
    true,
  );

  function finishDrag(event) {
    if (!activeDrag || event.pointerId !== activeDrag.pointerId) return;
    event.preventDefault();
    event.stopPropagation();
    if (activeDrag.field.isConnected) saveLayout(activeDrag.field, activeDrag.state);
    activeDrag = null;
  }

  window.addEventListener("pointerup", finishDrag, true);
  window.addEventListener("pointercancel", finishDrag, true);

  window.addEventListener("resize", () => {
    document.querySelectorAll("#fp").forEach((root) => {
      const state = states.get(root);
      if (!state) return;
      for (const [name, point] of Object.entries(readLayout())) {
        const element = state.elements[name];
        if (element && point) setPosition(root, name, element, point);
      }
    });
  });

  const observer = new MutationObserver(() => {
    document.querySelectorAll("#fp").forEach(initialize);
  });
  observer.observe(document.documentElement, { childList: true, subtree: true });
  document.querySelectorAll("#fp").forEach(initialize);
})();
