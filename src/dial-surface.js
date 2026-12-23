/* v8.1.0 instrument surface: native SVG only.
   v8.0.0 cloned the geometry layers into an XML string, decoded a large SVG image and resampled it
   through a canvas at 1.5x device pixels. That raster underlay was the source of soft instrument
   surfaces, late or partial repaints after a resize, DPR mismatches and flicker while the replacement
   frame decoded. The instruments are vector artwork: the browser now draws the SVG geometry directly
   with shape-rendering="geometricPrecision", text and moving bodies stay native SVG as before, and any
   raster underlay left by an older session is removed. The returned redraw function is kept so the
   callers stay unchanged. */
export function dialSurface(svg) {
  if (svg?.parentElement) {
    for (const node of svg.parentElement.querySelectorAll(':scope > .dial-surface, :scope > .sky-surface')) node.remove();
  }
  svg?.classList.remove('has-dial-surface', 'has-sky-surface');
  return function redraw() {};
}
