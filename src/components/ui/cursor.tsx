'use client';

import * as React from 'react';
import {
  motion,
  useMotionValue,
  useSpring,
  AnimatePresence,
  type HTMLMotionProps,
  type SpringOptions,
} from 'motion/react';

import { cn } from '@/lib/utils';

type CursorContextType = {
  cursorPos: { x: number; y: number };
  isActive: boolean;
  isPointer: boolean;
  isDown: boolean;
  isOnBlue: boolean;
  cursorEnabled: boolean;
  containerRef: React.RefObject<HTMLDivElement | null>;
  cursorRef: React.RefObject<HTMLDivElement | null>;
};

const CursorContext = React.createContext<CursorContextType | undefined>(
  undefined,
);

const useCursor = (): CursorContextType => {
  const context = React.useContext(CursorContext);
  if (!context) {
    throw new Error('useCursor must be used within a CursorProvider');
  }
  return context;
};

type SourceCapabilitiesMouseEvent = MouseEvent & {
  sourceCapabilities?: { firesTouchEvents?: boolean } | null;
};

function isTouchGeneratedMouseEvent(event: MouseEvent): boolean {
  return (event as SourceCapabilitiesMouseEvent).sourceCapabilities?.firesTouchEvents === true;
}

function isBlueColor(value: string): boolean {
  const match = value.match(/rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:[,/\s]+([\d.]+))?\s*\)/i);
  if (!match) return value.toLowerCase().includes('#3954ff') || value.toLowerCase().includes('#4d63ff');
  const r = Number(match[1]);
  const g = Number(match[2]);
  const b = Number(match[3]);
  const a = match[4] === undefined ? 1 : Number(match[4]);
  if (!Number.isFinite(r + g + b) || a < 0.45) return false;
  return b > 120 && b - r > 28 && b > g * 1.08 && !(r > 210 && g > 210 && b > 210);
}

function isBlueSurface(target: EventTarget | null, parent: HTMLElement): boolean {
  if (!(target instanceof Element)) return false;
  let element: Element | null = target;
  while (element && element !== parent.parentElement) {
    const style = getComputedStyle(element);
    if (isBlueColor(style.backgroundColor)) return true;
    if (isBlueColor(style.backgroundImage)) return true;
    if (element === parent) break;
    element = element.parentElement;
  }
  return false;
}

const CURSOR_QUERY = '(hover: hover) and (pointer: fine)';

function getCursorSupport(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia(CURSOR_QUERY).matches
  );
}

const INTERACTIVE_SELECTOR = [
  'a[href]:not([aria-disabled="true"])',
  'button:not([disabled])',
  'input:not([disabled])',
  'textarea:not([disabled])',
  'select:not([disabled])',
  'label',
  '[role="button"]:not([aria-disabled="true"])',
  '[tabindex]:not([tabindex="-1"])',
  '[contenteditable="true"]',
  '.cursor-pointer',
  '[data-cursor="pointer"]',
].join(',');

type CursorProviderProps = React.ComponentProps<'div'> & {
  children: React.ReactNode;
};

function CursorProvider({ ref, children, ...props }: CursorProviderProps) {
  const [cursorPos, setCursorPos] = React.useState({ x: 0, y: 0 });
  const [isActive, setIsActive] = React.useState(false);
  const [isPointer, setIsPointer] = React.useState(false);
  const [isDown, setIsDown] = React.useState(false);
  const [isOnBlue, setIsOnBlue] = React.useState(false);
  const [cursorEnabled, setCursorEnabled] = React.useState(getCursorSupport);
  const containerRef = React.useRef<HTMLDivElement>(null);
  const cursorRef = React.useRef<HTMLDivElement>(null);
  React.useImperativeHandle(ref, () => containerRef.current as HTMLDivElement);

  React.useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;

    const query = window.matchMedia(CURSOR_QUERY);
    const updateCursorSupport = () => {
      setCursorEnabled(query.matches);
      if (!query.matches) {
        setIsActive(false);
        setIsPointer(false);
        setIsDown(false);
        setIsOnBlue(false);
      }
    };

    updateCursorSupport();
    query.addEventListener('change', updateCursorSupport);
    return () => query.removeEventListener('change', updateCursorSupport);
  }, []);

  React.useEffect(() => {
    const parent = containerRef.current?.parentElement;
    if (!parent) return;

    if (!cursorEnabled) {
      parent.classList.remove('cursor-none-all');
      if (parent.style.cursor === 'none') parent.style.cursor = '';
      setIsActive(false);
      setIsPointer(false);
      setIsDown(false);
      setIsOnBlue(false);
      return;
    }

    const previousPosition = parent.style.position;
    const previousCursor = parent.style.cursor;
    if (getComputedStyle(parent).position === 'static') {
      parent.style.position = 'relative';
    }

    const hideNativeCursor = () => {
      parent.style.cursor = 'none';
      parent.classList.add('cursor-none-all');
    };
    const restoreNativeCursor = () => {
      parent.style.cursor = previousCursor;
      parent.classList.remove('cursor-none-all');
    };

    const isInteractiveTarget = (target: EventTarget | null) => {
      if (!(target instanceof Element)) return false;
      const match = target.closest(INTERACTIVE_SELECTOR);
      return !!match && parent.contains(match);
    };

    const updatePointerKind = (event: MouseEvent | PointerEvent) => {
      setIsPointer(isInteractiveTarget(event.target));
      setIsOnBlue(isBlueSurface(event.target, parent));
    };

    // Touch-originated compatibility mouse events must never create or move the custom cursor.
    let recentTouchUntil = 0;

    const handleMouseMove = (event: MouseEvent) => {
      if (recentTouchUntil > Date.now() || isTouchGeneratedMouseEvent(event)) return;
      // Cursor is position:fixed; use viewport coords so scrolling never drags it up/down.
      setCursorPos({ x: event.clientX, y: event.clientY });
      setIsActive(true);
      hideNativeCursor();
      updatePointerKind(event);
    };

    const handleMouseLeave = () => {
      setIsActive(false);
      setIsPointer(false);
      setIsDown(false);
      setIsOnBlue(false);
      restoreNativeCursor();
    };

    const handleMouseDown = (event: MouseEvent) => {
      if (recentTouchUntil > Date.now() || isTouchGeneratedMouseEvent(event)) return;
      setIsDown(true);
      setIsActive(true);
      hideNativeCursor();
      updatePointerKind(event);
    };

    const handlePointerDown = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') {
        // Browsers may synthesize mouse events after touch; ignore that compatibility sequence.
        if (event.pointerType) recentTouchUntil = Date.now() + 1000;
        setIsActive(false);
        setIsPointer(false);
        setIsDown(false);
        setIsOnBlue(false);
        restoreNativeCursor();
        return;
      }
      handleMouseDown(event);
    };

    const handlePointerUp = () => setIsDown(false);
    const handleBlur = () => {
      setIsDown(false);
      setIsPointer(false);
      setIsOnBlue(false);
    };

    parent.addEventListener('mousemove', handleMouseMove);
    parent.addEventListener('mouseleave', handleMouseLeave);
    parent.addEventListener('mousedown', handleMouseDown);
    parent.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('mouseup', handlePointerUp);
    document.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('blur', handleBlur);

    return () => {
      parent.removeEventListener('mousemove', handleMouseMove);
      parent.removeEventListener('mouseleave', handleMouseLeave);
      parent.removeEventListener('mousedown', handleMouseDown);
      parent.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('mouseup', handlePointerUp);
      document.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('blur', handleBlur);
      restoreNativeCursor();
      parent.style.position = previousPosition;
    };
  }, [cursorEnabled]);

  return (
    <CursorContext.Provider
      value={{ cursorPos, isActive, isPointer, isDown, isOnBlue, cursorEnabled, containerRef, cursorRef }}
    >
      <div ref={containerRef} data-slot="cursor-provider" {...props}>
        {children}
      </div>
    </CursorContext.Provider>
  );
}

type CursorProps = HTMLMotionProps<'div'> & {
  children: React.ReactNode;
};

function Cursor({ ref, children, className, style, ...props }: CursorProps) {
  const { cursorPos, isActive, isPointer, isDown, isOnBlue, cursorEnabled, cursorRef } = useCursor();
  React.useImperativeHandle(ref, () => cursorRef.current as HTMLDivElement);

  if (!cursorEnabled) return null;

  return (
    <AnimatePresence>
      {isActive && (
        <motion.div
          ref={cursorRef}
          data-slot="cursor"
          data-cursor-state={isDown ? 'grabbing' : isPointer ? 'pointer' : 'default'}
          data-on-blue={isOnBlue ? 'true' : 'false'}
          className={cn(
            'pointer-events-none z-[10001] fixed -translate-x-1/2 -translate-y-1/2',
            className,
          )}
          style={{ top: cursorPos.y, left: cursorPos.x, ...style }}
          initial={{ scale: 0, opacity: 0 }}
          animate={{
            scale: isDown ? 0.78 : isPointer ? 1.12 : 1,
            opacity: 1,
          }}
          exit={{ scale: 0, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 520, damping: 18, mass: 0.35 }}
          {...props}
        >
          {isPointer ? <HandIcon onBlue={isOnBlue} /> : children}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function HandIcon({ onBlue }: { onBlue: boolean }) {
  return (
    <svg
      aria-hidden="true"
      className={`size-[33.92px] drop-shadow-[0_3px_3px_rgba(0,0,0,0.35)] ${onBlue ? 'text-white' : 'text-[#3954ff]'}`}
      fill="currentColor"
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <filter id="cursor-hand-3d" x="-30%" y="-30%" width="160%" height="160%">
          <feDropShadow dx="0" dy="1.4" stdDeviation="1" floodColor="rgba(0,0,0,.45)" />
          <feDropShadow dx="-0.5" dy="-0.6" stdDeviation="0.5" floodColor="rgba(255,255,255,.35)" />
        </filter>
      </defs>
      <path
        d="M9 12.4V5.1a1.55 1.55 0 0 1 3.1 0v6.2m0-3.1v-3.8a1.55 1.55 0 0 1 3.1 0v6.1m0-2.9a1.55 1.55 0 0 1 3.1 0v5.7m0-3.5a1.55 1.55 0 0 1 2.7 1.1l-.9 4.7A4.35 4.35 0 0 1 13.2 20h-1.4a4.35 4.35 0 0 1-4.3-4.4v-3.2l1.5-.9a1.35 1.35 0 0 1 1.8.9Z"
        filter="url(#cursor-hand-3d)"
        stroke={onBlue ? 'rgba(255,255,255,.55)' : 'rgba(255,255,255,.45)'}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="0.65"
      />
    </svg>
  );
}

type Align =
  | 'top'
  | 'top-left'
  | 'top-right'
  | 'bottom'
  | 'bottom-left'
  | 'bottom-right'
  | 'left'
  | 'right'
  | 'center';

type CursorFollowProps = HTMLMotionProps<'div'> & {
  sideOffset?: number;
  align?: Align;
  transition?: SpringOptions;
  children: React.ReactNode;
};

function CursorFollow({
  ref,
  sideOffset = 15,
  align = 'bottom-right',
  children,
  className,
  style,
  transition = { stiffness: 500, damping: 50, bounce: 0 },
  ...props
}: CursorFollowProps) {
  const { cursorPos, isActive, isDown, cursorEnabled, cursorRef } = useCursor();
  const cursorFollowRef = React.useRef<HTMLDivElement>(null);
  React.useImperativeHandle(
    ref,
    () => cursorFollowRef.current as HTMLDivElement,
  );

  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const springX = useSpring(x, transition);
  const springY = useSpring(y, transition);

  const calculateOffset = React.useCallback(() => {
    const rect = cursorFollowRef.current?.getBoundingClientRect();
    const width = rect?.width ?? 0;
    const height = rect?.height ?? 0;

    let newOffset;

    switch (align) {
      case 'center':
        newOffset = { x: width / 2, y: height / 2 };
        break;
      case 'top':
        newOffset = { x: width / 2, y: height + sideOffset };
        break;
      case 'top-left':
        newOffset = { x: width + sideOffset, y: height + sideOffset };
        break;
      case 'top-right':
        newOffset = { x: -sideOffset, y: height + sideOffset };
        break;
      case 'bottom':
        newOffset = { x: width / 2, y: -sideOffset };
        break;
      case 'bottom-left':
        newOffset = { x: width + sideOffset, y: -sideOffset };
        break;
      case 'bottom-right':
        newOffset = { x: -sideOffset, y: -sideOffset };
        break;
      case 'left':
        newOffset = { x: width + sideOffset, y: height / 2 };
        break;
      case 'right':
        newOffset = { x: -sideOffset, y: height / 2 };
        break;
      default:
        newOffset = { x: 0, y: 0 };
    }

    return newOffset;
  }, [align, sideOffset]);

  React.useEffect(() => {
    if (!cursorEnabled) return;
    const offset = calculateOffset();
    const cursorRect = cursorRef.current?.getBoundingClientRect();
    const cursorWidth = cursorRect?.width ?? 20;
    const cursorHeight = cursorRect?.height ?? 20;

    x.set(cursorPos.x - offset.x + cursorWidth / 2);
    y.set(cursorPos.y - offset.y + cursorHeight / 2);
  }, [calculateOffset, cursorEnabled, cursorPos, cursorRef, x, y]);

  if (!cursorEnabled) return null;

  return (
    <AnimatePresence>
      {isActive && (
        <motion.div
          ref={cursorFollowRef}
          data-slot="cursor-follow"
          className={cn(
            'pointer-events-none z-[10002] fixed -translate-x-1/2 -translate-y-1/2',
            className,
          )}
          style={{ top: springY, left: springX, ...style }}
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: isDown ? 0.86 : 1, opacity: 1 }}
          exit={{ scale: 0, opacity: 0 }}
          {...props}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export {
  CursorProvider,
  Cursor,
  CursorFollow,
  useCursor,
  type CursorContextType,
  type CursorProviderProps,
  type CursorProps,
  type CursorFollowProps,
};
