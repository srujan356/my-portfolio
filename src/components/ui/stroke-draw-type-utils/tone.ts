import { useEffect, useState } from "react";
import type { BjorkTone } from "./palette";

export function useBjorkTone(tone?: BjorkTone): BjorkTone {
  const [detected, setDetected] = useState<BjorkTone>("light");

  useEffect(() => {
    if (tone) return;
    const root = document.documentElement;
    const update = () => setDetected(root.classList.contains("dark") ? "dark" : "light");
    update();
    const observer = new MutationObserver(update);
    observer.observe(root, { attributes: true, attributeFilter: ["class"] });
    return () => observer.disconnect();
  }, [tone]);

  return tone ?? detected;
}
