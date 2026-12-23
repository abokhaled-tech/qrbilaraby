"use client";

import { QRCodeCanvas } from "qrcode.react";

export default function PermanentQr({ url, name }: { url: string; name: string }) {
  function download() {
    const canvas = document.getElementById("permanent-business-qr") as HTMLCanvasElement | null;
    if (!canvas) return;
    const link = document.createElement("a");
    link.download = `${name}-qr.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  }

  return <div className="permanent-qr"><QRCodeCanvas id="permanent-business-qr" value={url} size={150} level="H" includeMargin /><strong>QR الخاص بنشاطك</strong><button type="button" onClick={download}>تنزيل الكود</button></div>;
}
