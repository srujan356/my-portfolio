import { useEffect } from 'react';

/** Marks each `[data-reveal]` block on the page `.is-visible` once it scrolls into view (see index.css). */
export function useReveal() {
  useEffect(() => {
    const blocks = document.querySelectorAll<HTMLElement>('[data-reveal]:not(.is-visible)');
    if (!('IntersectionObserver' in window)) {
      blocks.forEach((el) => el.classList.add('is-visible'));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '0px 0px -12% 0px', threshold: 0.15 },
    );
    blocks.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);
}
