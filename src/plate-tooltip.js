/* v8.1.0 universal tooltip timing for the astrolabe and clock plates.
   Approved behaviour: 120 ms appearance delay, 120 ms switching delay, 0 ms dismissal delay,
   about 3 CSS pixels of movement tolerance (pointer jitter inside 3 px neither switches nor dismisses).
   No locking, no nested tooltips, no progress indicators. Pure state machine with injected timers,
   so the exact timing is testable in Node. */
export const TIP_TIMING = Object.freeze({ appear: 120, switch: 120, dismiss: 0, tolerance: 3 });

export function createTipController(o = {}) {
  const timing = { ...TIP_TIMING, ...(o.timing || {}) };
  const setTimer = o.setTimer || ((fn, ms) => setTimeout(fn, ms));
  const clearTimer = o.clearTimer || (id => clearTimeout(id));
  const onShow = o.onShow || (() => {});
  const onHide = o.onHide || (() => {});
  const onMove = o.onMove || (() => {});

  let shown = null;       // { key, hit, x, y }
  let pending = null;     // { key, hit, x, y, timer }
  let anchor = null;      // last accepted pointer position
  let pointer = null;     // latest pointer position (any distance)

  function cancelPending() {
    if (pending) { clearTimer(pending.timer); pending = null; }
  }
  function hideNow() {
    cancelPending();
    if (!shown) return;
    const was = shown;
    shown = null;
    if (timing.dismiss > 0) {
      pending = { key: null, hideTimer: setTimer(() => { pending = null; }, timing.dismiss) };
    }
    onHide(was.hit, was.x, was.y);
  }
  function schedule(hit, x, y, delay) {
    cancelPending();
    const item = { key: hit.key, hit, x, y, timer: null };
    pending = item;
    item.timer = setTimer(() => {
      if (pending !== item) return;
      pending = null;
      shown = { key: hit.key, hit, x, y };
      onShow(hit, x, y);
    }, delay);
  }
  /** Pointer moved to (x, y) over `hit` (null when over empty space). */
  function move(hit, x, y) {
    pointer = { x, y };
    if (anchor && Math.hypot(x - anchor.x, y - anchor.y) <= timing.tolerance) {
      // Inside the movement tolerance: keep the current target and any running timer,
      // but let the tooltip follow the pointer. A tiny move onto nothing still dismisses.
      if (shown) { shown.x = x; shown.y = y; onMove(shown.hit, x, y); }
      else if (pending && pending.hit) { pending.x = x; pending.y = y; }
      return;
    }
    anchor = { x, y };
    if (!hit) { hideNow(); return; }
    if (shown && hit.key === shown.key) {
      cancelPending();
      shown.hit = hit; shown.x = x; shown.y = y;
      onMove(hit, x, y);
      return;
    }
    if (pending && pending.hit && pending.key === hit.key) {
      pending.hit = hit; pending.x = x; pending.y = y;
      return;
    }
    // A different target (or the first one): appearance or switching delay.
    schedule(hit, x, y, shown ? timing.switch : timing.appear);
  }
  /** Pointer left the plate: dismiss at once. */
  function leave() { anchor = null; pointer = null; hideNow(); }
  /** Pointer pressed or the view changed: dismiss at once. */
  function dismiss() { anchor = null; pointer = null; hideNow(); }
  /** After a live redraw, re-test the target under the stationary pointer. Same target keeps the card open. */
  function refresh(hit, x = pointer?.x ?? shown?.x ?? 0, y = pointer?.y ?? shown?.y ?? 0) {
    if (!shown) return;
    if (hit && hit.key === shown.key) { shown.hit = hit; shown.x = x; shown.y = y; onMove(hit, x, y); return; }
    hideNow();
  }
  return {
    move, leave, dismiss, refresh,
    get shown() { return shown; },
    get pending() { return pending; },
    timing
  };
}
