import { QRCodeCanvas } from "qrcode.react";
import { getPublicDrawUrl } from "../utils/publicUrl";

/** QR for the public `/draw` URL (saved “Save for QR” → VITE_PUBLIC_APP_URL → current origin). */
export function PublicDrawQr({ size = 112 }: { size?: number }) {
  const url = getPublicDrawUrl();

  return (
    <div className="flex flex-col items-center gap-1">
      <div className="rounded-2xl bg-white p-2 shadow-[0_0_24px_rgba(176,38,255,0.25)]">
        <QRCodeCanvas value={url} size={size} includeMargin level="M" />
      </div>
      <p className="max-w-[min(220px,32vw)] break-all text-center text-[9px] font-medium leading-snug text-white/50" title={url}>
        {url}
      </p>
      <span className="text-[9px] font-semibold uppercase tracking-wider text-fuchsia-200/80">Scan to draw</span>
    </div>
  );
}
