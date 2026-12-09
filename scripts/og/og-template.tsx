/**
 * TarsOnlineCafe OG / cover template — satori / @vercel/og (next/og ImageResponse) friendly.
 * Mirrors og_template.py: square cream panel (1px Graphite Ink border) over an optional plate,
 * brand mark top-left in the panel (88px tall at 1200 wide; real brand/tars-mark-cream.png), amber kicker top-right, Inter 500 title, hairline footer with date (left) + tarsonlinecafe.work (right),
 * outer 1px frame. No rounded corners, no shadows, no pure white.
 *
 * Usage (Vercel edge / Node):
 *   import { ImageResponse } from '@vercel/og';
 *   return new ImageResponse(<OgCard title=… kicker="Case study" date="9 Dec 2026" plateUrl=… markUrl=… />,
 *     { width: 1200, height: 630, fonts: await interFonts() });
 * For the 1600x900 cover pass scale={4/3} and width 1600 / height 900.
 */
import * as React from 'react';

export const tokens = {
  cream: '#fffef2', oat: '#f6f5e8', packaging: '#e7e1d4', ink: '#21201c',
  ash: '#63635e', hairline: '#d6d5cc', amber: '#945c26',
};

export async function interFonts(base = 'https://tarsonlinecafe.work/fonts') {
  // Self-host the TTFs from template/fonts (OFL). satori needs TTF/OTF/WOFF, not WOFF2.
  const load = (f: string) => fetch(`${base}/${f}`).then((r) => r.arrayBuffer());
  return [
    { name: 'Inter', data: await load('Inter-Regular.ttf'), weight: 400 as const, style: 'normal' as const },
    { name: 'Inter', data: await load('Inter-Medium.ttf'), weight: 500 as const, style: 'normal' as const },
    { name: 'Inter', data: await load('Inter-SemiBold.ttf'), weight: 600 as const, style: 'normal' as const },
  ];
}

/** Rough auto-size: shrink the title as it grows (satori has no measureText). */
export function titleSize(title: string, scale = 1) {
  const n = title.length;
  const px = n <= 28 ? 54 : n <= 48 ? 48 : n <= 70 ? 42 : n <= 95 ? 36 : 30;
  return Math.round(px * scale);
}

type Props = {
  title: string; kicker?: string; date?: string;
  plateUrl?: string; markUrl: string; side?: 'left' | 'right'; scale?: number;
};

export function OgCard({ title, kicker = 'Blog', date = '', plateUrl, markUrl, side = 'left', scale = 1 }: Props) {
  const k = (v: number) => Math.round(v * scale);
  const W = k(1200), H = k(630);
  const fs = titleSize(title, scale);
  return (
    <div style={{ width: W, height: H, display: 'flex', position: 'relative', fontFamily: 'Inter',
      backgroundColor: tokens.oat, flexDirection: side === 'left' ? 'row' : 'row-reverse' }}>
      {plateUrl ? (
        <img src={plateUrl} width={W} height={H} style={{ position: 'absolute', top: 0, left: 0, objectFit: 'cover' }} />
      ) : null}
      {/* text panel */}
      <div style={{ position: 'absolute', top: k(64), bottom: k(64), width: k(600),
        [side === 'left' ? 'left' : 'right']: k(56), backgroundColor: tokens.cream,
        border: `1px solid ${tokens.ink}`, display: 'flex', flexDirection: 'column', padding: k(36) }}>
        {/* top row: brand mark lockup (top-left, 88px tall at 1200 wide) — only when a plate is used;
            without a plate the large mark in the packaging field is the single mark */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: plateUrl ? 'space-between' : 'flex-start', height: k(88) }}>
          {plateUrl ? <img src={markUrl} height={k(88)} width={k(72)} /> : null}
          <div style={{ display: 'flex', alignItems: 'center', color: tokens.amber, fontSize: k(17), fontWeight: 500 }}>
            <div style={{ width: k(9), height: k(9), backgroundColor: tokens.amber, marginRight: k(10) }} />
            {kicker}
          </div>
        </div>
        <div style={{ display: 'flex', flexGrow: 1, alignItems: 'center', fontSize: fs, lineHeight: 1.2, fontWeight: 500,
          color: tokens.ink, letterSpacing: 0 }}>
          {title}
        </div>
        <div style={{ display: 'flex', borderTop: `1px solid ${tokens.hairline}`, paddingTop: k(16),
          justifyContent: 'space-between', fontSize: k(17), color: tokens.ash }}>
          <span>{date}</span>
          <span>tarsonlinecafe.work</span>
        </div>
      </div>
      {!plateUrl ? (
        <div style={{ position: 'absolute', top: k(64), bottom: k(64), width: k(448),
          [side === 'left' ? 'right' : 'left']: k(56), backgroundColor: tokens.packaging,
          border: `1px solid ${tokens.ink}`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <img src={markUrl} height={k(310)} width={k(253)} />
        </div>
      ) : null}
      {/* outer hairline frame */}
      <div style={{ position: 'absolute', top: k(28), left: k(28), right: k(28), bottom: k(28),
        border: `1px solid ${tokens.ink}`, display: 'flex' }} />
    </div>
  );
}
