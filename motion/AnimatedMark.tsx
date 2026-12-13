/**
 * AnimatedMark — TarsOnlineCafe brand mark with a slow, refined reveal.
 *
 * Artwork: the real `brand/tars-mark-cream.png` from nottherealtar/react-portfolio (620x760,
 * transparent ground). The repo has no SVG version of the mark, so this component embeds that PNG
 * unchanged as an <image> and animates only opacity, scale and a clip-path wipe. Nothing is redrawn
 * or recoloured. Keep the 620:760 aspect ratio (width = height * 0.8158).
 *
 * Motion (see MOTION.md):
 *  - reveal on mount: opacity 0→1, scale .985→1, and a clip-path wipe that uncovers the mark
 *    bottom→top. 1100 ms, cubic-bezier(0.22, 1, 0.36, 1). Plays once. No bounce, no overshoot.
 *  - `breathe` (optional): opacity 1↔.9 and scale 1↔1.012 over 9 s, ease-in-out, infinite.
 *  - prefers-reduced-motion: reduce → static mark, no animation.
 *
 * Usage: <AnimatedMark size={88} /> | <AnimatedMark size={160} breathe /> | <AnimatedMark reveal={false} />
 */

type Props = {
  size?: number;            // rendered height in px
  src?: string;             // path to brand/tars-mark-cream.png
  reveal?: boolean;         // play the load reveal (default true)
  breathe?: boolean;        // gentle idle breathe (default false)
  delay?: number;           // ms before the reveal starts
  title?: string;           // accessible name; omit for decorative use
  className?: string;
};

const RATIO = 620 / 760;

export function AnimatedMark({
  size = 88, src = '/brand/tars-mark-cream.png', reveal = true, breathe = false,
  delay = 0, title, className,
}: Props) {
  const w = Math.round(size * RATIO);
  return (
    <svg
      className={['toc-mark', reveal && 'toc-mark--reveal', breathe && 'toc-mark--breathe', className].filter(Boolean).join(' ')}
      width={w} height={size} viewBox="0 0 620 760"
      role={title ? 'img' : undefined} aria-hidden={title ? undefined : true}
      style={{ ['--toc-delay' as string]: `${delay}ms` }}
    >
      {title ? <title>{title}</title> : null}
      <g className="toc-mark__art">
        <image href={src} x="0" y="0" width="620" height="760" preserveAspectRatio="xMidYMid meet" />
      </g>
    </svg>
  );
}

export default AnimatedMark;
