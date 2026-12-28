"use client";
import { useEffect, useRef } from "react";
import { Html5Qrcode, Html5QrcodeSupportedFormats as F } from "html5-qrcode";

export default function Scanner({ onRead, onError }: { onRead: (t: string) => void; onError: (m: string) => void }) {
  const done = useRef(false);
  useEffect(() => {
    done.current = false;
    const s = new Html5Qrcode("scan", {
      formatsToSupport: [F.EAN_13, F.EAN_8, F.UPC_A, F.QR_CODE],
      useBarCodeDetectorIfSupported: true,
      verbose: false,
    });
    const started = s.start({ facingMode: "environment" }, {
      fps: 10,
      qrbox: (w: number, h: number) => ({ width: Math.floor(w * 0.9), height: Math.floor(h * 0.6) }),
      videoConstraints: { facingMode: "environment", width: { ideal: 1920 }, height: { ideal: 1080 } },
    }, t => { if (!done.current) { done.current = true; onRead(t); } }, undefined)
      .then(() => true)
      .catch(() => { onError("Caméra refusée ou indisponible. Autorisez-la ou saisissez à la main."); return false; });
    return () => { started.then(ok => { if (ok) s.stop().then(() => s.clear()); }); };
  }, []);
  return <div id="scan" className="panel overflow-hidden" />;
}