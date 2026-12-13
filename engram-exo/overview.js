const english = document.documentElement.lang === "en";
const textForPage = (zh, en) => english ? en : zh;
const motionPreference = matchMedia("(prefers-reduced-motion: reduce)");

function mountBench() {
  const bench = document.querySelector(".bench");
  const controls = bench.querySelector(".play-controls");
  const toggle = controls.querySelector(".play-toggle");
  const replay = controls.querySelector(".replay");
  const status = bench.querySelector(".stage-text");
  const clock = bench.querySelector(".clock");
  const steps = [...bench.querySelectorAll(".steps li")];
  const offMs = Number(bench.dataset.offNs) / 1e6;
  // Write and power-on holds set the presentation pace. Only the off interval is timed in the bench record.
  const holds = [1450, offMs, 1250];
  const messages = english ? ["Writing EXO1 data", "Simulated power cut", "Power restored · reading", "Readback complete · power-off time"] : ["把记录写进去", "模拟断电中", "重新通电，再读一次", "重新读完 · 模拟断电时长"];
  let stage = 3;
  let elapsed = 0;
  let paused = false;
  let since = null;
  let frame = 0;
  let visible = false;

  function updateClock() {
    if (stage !== 1) return;
    clock.textContent = (elapsed / 1000).toFixed(2) + " s";
    bench.style.setProperty("--off-progress", (100 * elapsed / offMs) + "%");
  }

  function renderStage() {
    bench.dataset.stage = String(stage);
    steps.forEach((step, index) => {
      step.classList.toggle("complete", index < stage);
      if (index === stage) step.setAttribute("aria-current", "step");
      else step.removeAttribute("aria-current");
    });
    status.textContent = messages[stage] + (paused ? textForPage("（已暂停）"," (paused)") : "");
    clock.textContent = stage >= 2 ? (offMs / 1000).toFixed(6) + " s" : "";
    updateClock();
    controls.hidden = motionPreference.matches;
    toggle.disabled = stage === 3;
    toggle.textContent = stage === 3 ? textForPage("已完成","Complete") : paused ? textForPage("继续","Resume") : textForPage("暂停","Pause");
  }

  function stopClock() {
    cancelAnimationFrame(frame);
    if (since !== null) elapsed += performance.now() - since;
    since = null;
  }

  function tick(now) {
    if (since !== null) elapsed += Math.max(0, now - since);
    since = now;
    if (elapsed >= holds[stage]) {
      stage++;
      elapsed = 0;
      renderStage();
    } else updateClock();
    if (stage < 3) frame = requestAnimationFrame(tick);
    else since = null;
  }

  function startClock() {
    if (visible && since === null && !paused && stage < 3 && !document.hidden) {
      since = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }

  function reset() {
    stopClock();
    stage = motionPreference.matches ? 3 : 0;
    elapsed = 0;
    paused = false;
    renderStage();
    startClock();
  }

  toggle.addEventListener("click", () => {
    stopClock();
    paused = !paused;
    renderStage();
    startClock();
  });
  replay.addEventListener("click", reset);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stopClock();
    else startClock();
  });
  // Start when the replay enters view, not while the visitor is in the fly lab.
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) startClock();
    else stopClock();
  }).observe(bench.querySelector(".bench-screen"));
  motionPreference.addEventListener("change", reset);
  reset();
}

function mountFlow() {
  const track = document.querySelector(".flow-track");
  const dot = track.querySelector(".pulse");
  const button = document.querySelector(".flow-toggle");
  const nodes = [...track.querySelectorAll(".node")];
  let animation;
  let paused = false;

  function layout() {
    const position = animation?.currentTime ?? 0;
    animation?.cancel();
    dot.hidden = button.hidden = motionPreference.matches;
    if (motionPreference.matches) return;
    const rect = track.getBoundingClientRect();
    const positions = nodes.map(node => {
      const box = node.getBoundingClientRect();
      return `translate(${box.left + box.width/2 - rect.left}px, ${box.top + box.height/2 - rect.top}px)`;
    });
    // Hold at cold read (node 4), then deliver to the downstream reader.
    const frames = [[0,0,0], [0,.04,1], [1,.17,1], [2,.30,1], [3,.43,1],
                    [4,.56,1], [4,.64,1,true], [4,.78,1], [5,.91,1], [5,1,0]];
    animation = dot.animate(frames.map(([node,offset,opacity,highlight]) => ({
      transform: positions[node], offset, opacity,
      boxShadow: highlight ? "var(--cold-glow)" : "var(--moving-glow)"
    })), {duration: 7200, iterations: Infinity});
    animation.currentTime = position;
    if (paused) animation.pause();
  }

  button.addEventListener("click", () => {
    paused = !paused;
    if (paused) animation.pause();
    else animation.play();
    button.textContent = paused ? textForPage("继续光点","Resume the dot") : textForPage("暂停光点","Pause the dot");
  });
  motionPreference.addEventListener("change", layout);
  new ResizeObserver(layout).observe(track);
  layout();
}

mountBench();
mountFlow();
