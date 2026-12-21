// Content protection: deters casual copying of imagery, frames, copy and source.
// Inputs, textareas and selects stay fully usable.
const EDITABLE = 'input, textarea, select, [contenteditable="true"]';

export function initProtection() {
  document.addEventListener(
    'contextmenu',
    (e) => {
      if (e.target instanceof Element && e.target.closest(EDITABLE)) return;
      e.preventDefault();
    },
    { capture: true }
  );

  document.addEventListener(
    'dragstart',
    (e) => {
      const t = e.target;
      if (t instanceof Element && t.closest('img, canvas, svg, picture, video')) e.preventDefault();
    },
    { capture: true }
  );

  document.addEventListener(
    'keydown',
    (e) => {
      const key = (e.key || '').toLowerCase();
      const mod = e.ctrlKey || e.metaKey;
      const blocked =
        key === 'f12' ||
        (mod && (key === 's' || key === 'u')) ||
        (mod && e.shiftKey && (key === 'i' || key === 'j' || key === 'c')) ||
        (e.metaKey && e.altKey && (key === 'i' || key === 'j' || key === 'c' || key === 'u'));
      if (blocked) {
        e.preventDefault();
        e.stopPropagation();
      }
    },
    { capture: true }
  );

  // Text selection and clipboard (outside form fields).
  const outsideEditable = (e) => !(e.target instanceof Element && e.target.closest(EDITABLE));
  ['selectstart', 'copy', 'cut'].forEach((type) =>
    document.addEventListener(
      type,
      (e) => {
        if (outsideEditable(e)) e.preventDefault();
      },
      { capture: true }
    )
  );

  // Mobile long-press: suppress the image / link callout sheet on touch devices.
  document.addEventListener(
    'touchstart',
    (e) => {
      if (e.touches.length > 1) return;
      const t = e.target;
      if (t instanceof Element && t.closest('img, canvas, picture, video')) t.setAttribute('draggable', 'false');
    },
    { passive: true, capture: true }
  );
}
