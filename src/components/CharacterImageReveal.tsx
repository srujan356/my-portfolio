import { useState, useMemo } from 'react';

type Img = { src: string; alt: string };

export default function CharacterImageReveal({
  text,
  images,
  className = '',
}: {
  text: string;
  images: Img[];
  className?: string;
}) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const characters = useMemo(
    () => text.split('').map((char, index) => ({ char, index, isSpace: char === ' ' })),
    [text],
  );

  return (
    <div
      className={`relative inline-flex flex-wrap items-center justify-center gap-0 ${className}`}
      style={{ color: '#121416' }}
    >
      {characters.map(({ char, index, isSpace }) => {
        const image = images[index % images.length];
        return (
          <span
            key={index}
            onMouseEnter={() => setHoveredIndex(index)}
            onMouseLeave={() => setHoveredIndex(null)}
            className="relative inline-block whitespace-pre"
          >
            <span
              className="inline-block transition-opacity duration-200"
              style={{ opacity: hoveredIndex === index ? 0 : 1 }}
            >
              {char}
            </span>
            {hoveredIndex === index && !isSpace && image && (
              <img
                alt={image.alt}
                className="pointer-events-none absolute top-1/2 left-1/2 z-10 rounded-md object-cover"
                src={image.src}
                style={{
                  transform: `translate(calc(-50% + 0px), calc(-50% + 0px))`,
                  width: 80,
                  height: 80,
                }}
              />
            )}
          </span>
        );
      })}
    </div>
  );
}