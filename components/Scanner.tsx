"use client";
import { useEffect, useRef } from "react";
import { BarcodeDetector } from "barcode-detector/ponyfill";

export default function Scanner({ onRead, onError }: { onRead: (t: string) => void; onError: (m: string) => void }) {
  const video = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    let stopped = false;
    let timer: ReturnType<typeof setTimeout>;
    let stream: MediaStream | undefined;
    const detector = new BarcodeDetector({ formats: ["ean_13", "ean_8", "upc_a", "qr_code"] });
    const stop = () => { stopped = true; clearTimeout(timer); stream?.getTracks().forEach(t => t.stop()); };

    async function scan() {
      if (stopped) return;
      try {
        const v = video.current!;
        // détecte sur l'image complète de la caméra, pas sur la version affichée
        const [code] = v.readyState >= 2 ? await detector.detect(v) : [];
        if (stopped) return;
        if (code) { stop(); onRead(code.rawValue); return; }
      } catch (e) {
        console.error("Détection impossible", e);
        if (!stopped) onError("Lecteur de codes-barres indisponible. Vérifiez la connexion ou saisissez à la main.");
        return;
      }
      timer = setTimeout(scan, 150);
    }

    (async () => {
      try {
        const s = await navigator.mediaDevices.getUserMedia({
          audio: false,
          video: { facingMode: "environment", width: { ideal: 1920 }, height: { ideal: 1080 } },
        });
        if (stopped) { s.getTracks().forEach(t => t.stop()); return; }
        stream = s;
        video.current!.srcObject = s;
        await video.current!.play();
        scan();
      } catch {
        if (!stopped) onError("Caméra refusée ou indisponible. Autorisez-la ou saisissez à la main.");
      }
    })();

    return stop;
  }, []);
  return <div className="panel overflow-hidden"><video ref={video} muted playsInline className="block w-full" /></div>;
}