export async function compress(file: File, max = 800): Promise<Blob> {
  const img = await createImageBitmap(file, { imageOrientation: "from-image" });
  const k = Math.min(1, max / Math.max(img.width, img.height));
  const c = document.createElement("canvas");
  c.width = img.width * k; c.height = img.height * k;
  c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
  let q = 0.85, blob: Blob;
  do {
    blob = await new Promise<Blob>((ok, ko) => c.toBlob(b => (b ? ok(b) : ko(new Error("Image illisible"))), "image/jpeg", q));
    q -= 0.1;
  } while (blob.size > 150_000 && q > 0.4);
  return blob;
}
