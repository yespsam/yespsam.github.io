// Use the town's geometry and camera only. No world state, archive or replay is loaded.
import {tabby} from './robot/town/tabby.mjs';
import {bake, camera} from './robot/town/blocks.mjs';

const stage = document.getElementById('sam-model');
const ctx = stage.getContext('2d');
if (ctx) mount();

function mount() {
  const scene = tabby(0, 'walk');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const front = .31;
  const turn = 2 * Math.PI;
  let yaw = front;
  let drag = null;
  let frame = 0;
  let started;
  let previous = -Infinity;
  let introducing = !reduced.matches;

  // A transparent frame keeps the existing CSS light pool visible. The sibling
  // image stays in place through module loading and until the first successful draw.
  function draw(moving) {
    const size = moving ? 480 : stage.width;
    const view = camera(yaw, .14, size / 2.79, size * .489, size * .93, 0, 0);
    const {canvas} = bake(scene, view, size, size, false, null);
    ctx.clearRect(0, 0, stage.width, stage.height);
    ctx.drawImage(canvas, 0, 0, stage.width, stage.height);
    stage.hidden = false;
  }

  function paint(now) {
    frame = 0;
    // One brief turn toward the visitor. Stop permanently on interaction.
    if (introducing) {
      // Bound CPU work on high-refresh displays. Start and end at the fallback angle.
      if (now - previous < 1000 / 30) return schedule();
      previous = now;
      started ??= now;
      const progress = Math.min(1, (now - started) / 4600);
      yaw = front * Math.cos(progress * turn);
      introducing = progress < 1;
    }
    try {
      draw(introducing || drag !== null);
    } catch (error) {
      stage.hidden = true;
      console.warn('Sam preview unavailable', error);
      return;
    }
    if (introducing) schedule();
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(paint);
  }

  function stopIntro() {
    if (!introducing) return;
    introducing = false;
    schedule();
  }

  function move(event) {
    if (event.pointerId !== drag?.id) return;
    yaw = drag.yaw - turn * (event.clientX - drag.x) / stage.clientWidth;
    schedule();
  }

  stage.addEventListener('pointerdown', event => {
    if (event.button !== 0 || !event.isPrimary || drag) return;
    stopIntro();
    stage.setPointerCapture(event.pointerId);
    drag = {id: event.pointerId, x: event.clientX, yaw};
  });
  stage.addEventListener('pointermove', move);
  function release(event) {
    if (drag?.id !== event.pointerId) return;
    if (event.type === 'pointerup') move(event);
    drag = null;
    schedule();
  }
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    stage.addEventListener(type, release);
  }
  stage.addEventListener('focus', stopIntro);
  document.addEventListener('keydown', event => {
    if (stage.hidden || drag || (event.target !== stage && event.target !== document.body)) return;
    if (event.altKey || event.metaKey || event.ctrlKey || event.shiftKey) return;
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    stopIntro();
    yaw += event.key === 'ArrowLeft' ? turn / 24 : -turn / 24;
    schedule();
  });
  reduced.addEventListener('change', stopIntro);
  schedule();
}
