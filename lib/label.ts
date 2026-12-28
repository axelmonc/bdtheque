import QRCode from "qrcode";
export const qr = (id: string) => QRCode.toDataURL(`${location.origin}/b/${id}`, { width: 400, margin: 2 });
export async function downloadLabel(id: string, text: string) {
  const img = new Image(); img.src = await qr(id); await img.decode();
  const c = document.createElement("canvas"); c.width = 400; c.height = 450;
  const x = c.getContext("2d")!;
  x.fillStyle = "#fff"; x.fillRect(0, 0, 400, 450); x.drawImage(img, 0, 0);
  x.fillStyle = "#000"; x.font = "24px sans-serif"; x.textAlign = "center"; x.fillText(text, 200, 425, 380);
  const a = document.createElement("a"); a.href = c.toDataURL(); a.download = `etiquette-${id}.png`; a.click();
}
