/**
 * Photo cropping maths, kept separate from the canvas code so it can be tested.
 * A rirekisho photo is 30 x 40 mm, i.e. a 3:4 portrait.
 */

export const PHOTO_ASPECT = 3 / 4; // width / height
/** Saved size in pixels: about 500 dpi at 30 x 40 mm, small enough for localStorage. */
export const PHOTO_OUTPUT = { width: 600, height: 800 };

export interface CropRect {
  sx: number;
  sy: number;
  sw: number;
  sh: number;
}

/**
 * Source rectangle to cut from an image.
 * @param zoom    1 = the largest 3:4 area that fits, 3 = one third of that size
 * @param offsetX -1 (far left) to 1 (far right), 0 = centred
 * @param offsetY -1 (top) to 1 (bottom), 0 = centred
 */
export function cropRect(imgW: number, imgH: number, zoom = 1, offsetX = 0, offsetY = 0): CropRect {
  const z = Math.min(Math.max(zoom, 1), 3);
  const clamp = (v: number) => Math.min(Math.max(v, -1), 1);
  // Largest 3:4 rectangle that fits in the image.
  let sw = imgW;
  let sh = imgW / PHOTO_ASPECT;
  if (sh > imgH) {
    sh = imgH;
    sw = imgH * PHOTO_ASPECT;
  }
  sw /= z;
  sh /= z;
  // Spare space on each axis; the offset chooses where inside it the crop sits.
  const spareX = imgW - sw;
  const spareY = imgH - sh;
  return {
    sx: (spareX / 2) * (1 + clamp(offsetX)),
    sy: (spareY / 2) * (1 + clamp(offsetY)),
    sw,
    sh,
  };
}
