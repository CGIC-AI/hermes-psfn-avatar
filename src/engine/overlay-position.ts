/**
 * Floating VTuber overlay positioning math.
 *
 * The overlay is anchored to one of four screen corners and then offset by a persisted
 * drag delta. Its dimensions change with the scale setting, and the bottom anchors sit
 * above the chat composer, so the usable viewport box is corner-dependent.
 *
 * Dragging is grab-relative: the offset at pointer-down plus the pointer's own travel.
 * A straight delta means the overlay moves the same pixels the cursor does and keeps the
 * exact point you grabbed under the cursor (an absolute "center under pointer" model makes
 * the overlay jump to the cursor on the first move). The result is clamped so the overlay
 * can never be dragged fully off-screen.
 */

export type OverlayCorner = 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left';

export interface OverlayViewport {
  /** Viewport (window) width in CSS pixels. */
  readonly width: number;
  /** Viewport (window) height in CSS pixels. */
  readonly height: number;
  /** Rendered overlay width in CSS pixels (`round(215 * scale)`). */
  readonly overlayWidth: number;
  /** Rendered overlay height in CSS pixels (`round(265 * scale)`). */
  readonly overlayHeight: number;
}

export interface OverlayOffset {
  x: number;
  y: number;
}

/** Fixed screen insets, mirroring the CSS `anchorStyle` in plugin.tsx. */
export const OVERLAY_INSET_X = 16;
export const OVERLAY_INSET_TOP = 46;
export const OVERLAY_INSET_BOTTOM = 148;

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/** Offset range that keeps the overlay inside the viewport for the current corner. */
export function overlayOffsetBounds(
  viewport: OverlayViewport,
  corner: OverlayCorner,
): { min: OverlayOffset; max: OverlayOffset } {
  const left = corner.endsWith('left');
  const top = corner.startsWith('top');
  return {
    min: {
      x: left ? -OVERLAY_INSET_X : OVERLAY_INSET_X - viewport.width + viewport.overlayWidth,
      y: top ? -OVERLAY_INSET_TOP : OVERLAY_INSET_BOTTOM - viewport.height + viewport.overlayHeight,
    },
    max: {
      x: left ? viewport.width - viewport.overlayWidth - OVERLAY_INSET_X : OVERLAY_INSET_X,
      y: top ? viewport.height - viewport.overlayHeight - OVERLAY_INSET_TOP : OVERLAY_INSET_BOTTOM,
    },
  };
}

/** Clamp an arbitrary drag offset into the current corner's on-screen range. */
export function clampOverlayOffset(
  offset: OverlayOffset,
  bounds: { min: OverlayOffset; max: OverlayOffset },
): OverlayOffset {
  return {
    x: clamp(offset.x, bounds.min.x, bounds.max.x),
    y: clamp(offset.y, bounds.min.y, bounds.max.y),
  };
}

/** The corner offset after dragging from `start` by the pointer's travel, clamped on-screen. */
export function overlayOffsetFromDelta(
  start: OverlayOffset,
  delta: OverlayOffset,
  bounds: { min: OverlayOffset; max: OverlayOffset },
): OverlayOffset {
  return clampOverlayOffset({ x: start.x + delta.x, y: start.y + delta.y }, bounds);
}
