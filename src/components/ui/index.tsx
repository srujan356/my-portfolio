import type { CSSProperties, ReactNode } from 'react';

/** Stagger index for `.reveal-fade` / `.reveal-line` items (see index.css). */
export const stagger = (i: number) => ({ '--i': i }) as CSSProperties;

/** Direction the source arrow SVG is drawn in; CSS rotates it to rest pointing right. */
export type ArrowRaw = 'right' | 'up-right' | 'down-right';

export function Arrow({ src, raw, size, className = '' }: { src: string; raw: ArrowRaw; size: number; className?: string }) {
  return (
    <img
      alt=""
      aria-hidden="true"
      className={`arrow-tilt block shrink-0 ${className}`}
      data-raw={raw}
      src={src}
      style={{ width: size, height: size }}
    />
  );
}

/** Label that rolls up on hover of the nearest `.group`. */
export function RollText({ children }: { children: string }) {
  return (
    <span className="roll">
      <span>{children}</span>
      <span aria-hidden="true">{children}</span>
    </span>
  );
}

type PillButtonProps = {
  label: string;
  icon: string;
  iconRaw: ArrowRaw;
  variant?: 'dark' | 'light';
  href?: string;
  onClick?: () => void;
  className?: string;
  target?: string;
  rel?: string;
};

export function PillButton({ label, icon, iconRaw, variant = 'dark', href, onClick, className = '', target, rel }: PillButtonProps) {
  const classes = `group btn-pill btn-pill--${variant} type-button inline-flex h-[49.75px] min-w-[190px] cursor-pointer items-center justify-between gap-5 rounded-full px-[20px] whitespace-nowrap ${className}`;
  const content = (
    <>
      <RollText>{label}</RollText>
      <Arrow className="btn-pill-icon" raw={iconRaw} size={19.35} src={icon} />
    </>
  );

  return href ? (
    <a className={classes} href={href} onClick={onClick} rel={rel} target={target}>
      {content}
    </a>
  ) : (
    <button className={classes} onClick={onClick} type="button">
      {content}
    </button>
  );
}

export function TextLink({
  label,
  icon,
  iconRaw,
  onClick,
  className = '',
}: {
  label: string;
  icon: string;
  iconRaw: ArrowRaw;
  onClick?: () => void;
  className?: string;
}) {
  return (
    <button
      className={`group type-button inline-flex cursor-pointer items-center gap-3 text-[#121416] transition-colors hover:text-[#3954ff] ${className}`}
      onClick={onClick}
      type="button"
    >
      <span className="link-underline">{label}</span>
      <Arrow raw={iconRaw} size={20.237} src={icon} />
    </button>
  );
}

type SectionHeaderProps = {
  label: string;
  lines: string[];
  intro?: string;
  aside?: ReactNode;
  tone?: 'light' | 'dark';
  size?: 'display' | 'xl';
};

/** Numbered eyebrow + two-tone display heading + supporting copy, shared by every section. */
export function SectionHeader({ label, lines, intro, aside, tone = 'light', size = 'display' }: SectionHeaderProps) {
  const dark = tone === 'dark';

  return (
    <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end" data-reveal>
      <div>
        <p className={`reveal-fade type-eyebrow flex items-center gap-3 ${dark ? 'text-[#8b9aff]' : 'text-[#293ed2]'}`}>
          {label}
        </p>
        <h2
          className={`mt-6 text-balance ${size === 'xl' ? 'type-display-xl max-w-[900px]' : 'type-display'} ${
            dark ? 'text-[#e8e8ea]' : 'text-[#121416]'
          }`}
        >
          {lines.map((line, i) => (
            <span key={line} className="reveal-line">
              <span className={i === lines.length - 1 ? 'text-[#3954ff]' : undefined} style={stagger(i + 1)}>
                {line}
              </span>
            </span>
          ))}
        </h2>
      </div>
      {intro && (
        <p className={`reveal-fade type-lead max-w-[360px] ${dark ? 'text-[#cfd0d4]' : 'text-[#5f6761]'}`} style={stagger(3)}>
          {intro}
        </p>
      )}
      {aside && (
        <div className="reveal-fade self-start lg:self-end" style={stagger(3)}>
          {aside}
        </div>
      )}
    </div>
  );
}
