"use client";
import { useRef, useState } from "react";
// Shrinks the photo in the browser (max 1600 px wide, WebP) before upload, so phone photos of 5-10 MB become ~150 KB.
export function PhotoInput({ hint }: { hint: string }) {
  const real = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  async function pick(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !real.current) return;
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, 1600 / bmp.width);
    const c = document.createElement("canvas");
    c.width = Math.round(bmp.width * scale); c.height = Math.round(bmp.height * scale);
    c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height);
    const blob: Blob = await new Promise((r) => c.toBlob((b) => r(b!), "image/webp", 0.82));
    const dt = new DataTransfer();
    dt.items.add(new File([blob], "car.webp", { type: "image/webp" }));
    real.current.files = dt.files;
    setPreview(URL.createObjectURL(blob));
  }
  return (
    <div className="grid gap-2">
      <input type="file" accept="image/*" onChange={pick} className="text-[14px]" aria-label="Photo" />
      <input ref={real} type="file" name="photo" className="hidden" tabIndex={-1} aria-hidden="true" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {preview && <img src={preview} alt="" className="max-h-40 rounded-lg object-contain" />}
      <p className="text-[12px] text-muted">{hint}</p>
    </div>
  );
}
