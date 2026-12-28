"use client";
import { useEffect, useRef } from "react";
import { Html5Qrcode } from "html5-qrcode";

export default function Scanner({ onRead, onError }: { onRead: (t: string) => void; onError: (m: string) => void }) {
  const done = useRef(false);
  useEffect(() => {
    done.current = false;
    const s = new Html5Qrcode("scan");
    const started = s.start({ facingMode: "environment" }, { fps: 10, qrbox: { width: 260, height: 160 } },
      t => { if (!done.current) { done.current = true; onRead(t); } }, undefined)
      .then(() => true)
      .catch(() => { onError("Caméra refusée ou indisponible. Autorisez-la ou saisissez à la main."); return false; });
    return () => { started.then(ok => { if (ok) s.stop().then(() => s.clear()); }); };
  }, []);
  return <div id="scan" className="panel overflow-hidden" />;
}
