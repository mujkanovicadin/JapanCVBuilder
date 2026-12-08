/**
 * Crop an uploaded photo to the 3:4 rirekisho format with zoom and position
 * sliders. The maths lives in lib/photo.ts (tested); this component only draws.
 * The original image stays in memory while cropping; only the 600 x 800 JPEG
 * result is saved, which keeps localStorage small.
 */
import { useEffect, useRef, useState } from "react";
import { cropRect, PHOTO_OUTPUT } from "../lib/photo";

interface Props {
  file: File;
  onDone: (dataUrl: string) => void;
  onCancel: () => void;
}

/** Draw the crop of `img` onto `canvas` at the canvas's size. */
function draw(canvas: HTMLCanvasElement, img: HTMLImageElement, zoom: number, x: number, y: number) {
  const r = cropRect(img.naturalWidth, img.naturalHeight, zoom, x, y);
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, r.sx, r.sy, r.sw, r.sh, 0, 0, canvas.width, canvas.height);
}

export function PhotoCropper({ file, onDone, onCancel }: Props) {
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  const [error, setError] = useState("");
  const [zoom, setZoom] = useState(1);
  const [x, setX] = useState(0);
  const [y, setY] = useState(-0.4); // faces are usually in the upper part
  const preview = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    // `active` stops a cancelled load (new file chosen, or React re-running the
    // effect in development) from reporting an error after its URL is revoked.
    let active = true;
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => active && setImg(image);
    image.onerror = () => active && setError("Could not read that image. Try a JPEG or PNG.");
    image.src = url;
    return () => {
      active = false;
      URL.revokeObjectURL(url);
    };
  }, [file]);

  useEffect(() => {
    if (img && preview.current) draw(preview.current, img, zoom, x, y);
  }, [img, zoom, x, y]);

  function save() {
    if (!img) return;
    const out = document.createElement("canvas");
    out.width = PHOTO_OUTPUT.width;
    out.height = PHOTO_OUTPUT.height;
    draw(out, img, zoom, x, y);
    onDone(out.toDataURL("image/jpeg", 0.85));
  }

  if (error) {
    return (
      <div className="cropper">
        <p className="error-text">{error}</p>
        <button type="button" onClick={onCancel}>
          Close
        </button>
      </div>
    );
  }

  return (
    <div className="cropper">
      <canvas ref={preview} width={150} height={200} className="crop-preview" />
      <div className="crop-controls">
        <label>
          Zoom
          <input type="range" min={1} max={3} step={0.05} value={zoom} onChange={(e) => setZoom(Number(e.target.value))} />
        </label>
        <label>
          Left / right
          <input type="range" min={-1} max={1} step={0.02} value={x} onChange={(e) => setX(Number(e.target.value))} />
        </label>
        <label>
          Up / down
          <input type="range" min={-1} max={1} step={0.02} value={y} onChange={(e) => setY(Number(e.target.value))} />
        </label>
        <p className="field-hint">Head and shoulders, face centred, about 2/3 of the height.</p>
        <div className="row">
          <button type="button" className="primary" onClick={save} disabled={!img}>
            Use photo
          </button>
          <button type="button" onClick={onCancel}>
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
