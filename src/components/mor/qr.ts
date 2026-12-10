/**
 * QR コードを SVG の path データにする（ビルド時に使う）。
 * 周囲の余白（クワイエットゾーン）込みの一辺のマス数と、暗いマスを並べた path を返す。
 */
import QRCode from 'qrcode';

/** 規格が求める周囲の余白（マス数） */
const QUIET_ZONE = 4;

export interface QrPath {
  /** viewBox の一辺（余白込みのマス数） */
  size: number;
  /** 暗いマスを 1×1 の正方形として並べた path の d */
  d: string;
}

export function qrPath(text: string): QrPath {
  const { modules } = QRCode.create(text, { errorCorrectionLevel: 'M' });
  const cells = Array.from(modules.data, (isDark, i) =>
    isDark ? `M${(i % modules.size) + QUIET_ZONE} ${Math.floor(i / modules.size) + QUIET_ZONE}h1v1h-1z` : '',
  );
  return { size: modules.size + QUIET_ZONE * 2, d: cells.join('') };
}
