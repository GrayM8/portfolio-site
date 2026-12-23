"use client";

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
  type RefObject,
} from "react";
import { Maximize2, X } from "lucide-react";
import { CAPTION_BUTTON } from "./FigureCaption";

const LightboxContext = createContext<{
  open: () => void;
  button: RefObject<HTMLButtonElement | null>;
} | null>(null);

type Props = {
  src: string;
  alt: string;
  caption?: string;
  children: ReactNode;
};

/**
 * Shows the original picture over the whole window. Holds one figure, with a
 * `LightboxSurface` around the picture and a `LightboxButton` in the caption.
 * Escape, the close button and a click beside the picture close it.
 */
export function Lightbox({ src, alt, caption, children }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    dialog.current?.showModal();
    // A modal dialog leaves the page behind it scrollable.
    const { style } = document.documentElement;
    style.overflow = "hidden";
    return () => {
      style.overflow = "";
    };
  }, [isOpen]);

  const onClose = () => {
    setIsOpen(false);
    // The browser returns focus only to what had it, and a click on the picture focuses nothing.
    button.current?.focus({ preventScroll: true });
  };
  const onClick = (e: MouseEvent<HTMLDialogElement>) => {
    if (!(e.target as Element).closest("img, p, button")) dialog.current?.close();
  };

  return (
    <LightboxContext value={{ open: () => setIsOpen(true), button }}>
      {children}
      <dialog
        ref={dialog}
        aria-label={caption || alt}
        onClose={onClose}
        onClick={onClick}
        // Dark in both themes, so the accent is the dark theme's too.
        className="[--accent:#ff7a1a] fixed inset-0 m-0 p-0 w-full h-full max-w-none max-h-none border-0 bg-[#0b0a07] text-[#f4ecd6] open:grid grid-rows-[auto_minmax(0,1fr)]"
      >
        {isOpen && (
          <>
            <div className="flex items-start justify-between gap-6 px-5 md:px-8 py-4">
              <p className="m-0 max-w-[80ch] font-serif italic text-[15px] md:text-[16px] leading-[1.45] text-[#cdc3ac]">
                {caption}
              </p>
              <button
                type="button"
                onClick={() => dialog.current?.close()}
                className="shrink-0 inline-flex items-center gap-2 px-3 py-2.5 cursor-pointer border border-[#4a4434] bg-transparent font-mono text-[11px] leading-none uppercase tracking-widest text-[#f4ecd6] transition-colors hover:border-accent hover:text-accent"
              >
                <X size={13} strokeWidth={1.75} aria-hidden />
                Close
              </button>
            </div>
            <div className="flex overflow-auto overscroll-contain px-5 md:px-8 pb-5 md:pb-8">
              {/* A phone fits one side of the picture and scrolls along the other: fitted
                  whole, a screenshot would be no larger than it is on the page. */}
              {/* eslint-disable-next-line @next/next/no-img-element -- the original file, at its own size */}
              <img
                src={src}
                alt={alt}
                className="block flex-none m-auto max-h-full max-w-full max-md:portrait:max-w-none [@media(orientation:landscape)_and_(max-height:500px)]:max-h-none"
              />
            </div>
          </>
        )}
      </dialog>
    </LightboxContext>
  );
}

/** Opens the picture on a click or tap. The button in the caption does the same for the keyboard. */
export function LightboxSurface({ children }: { children: ReactNode }) {
  const lightbox = useContext(LightboxContext);
  return (
    <div onClick={lightbox?.open} className="cursor-zoom-in">
      {children}
    </div>
  );
}

export function LightboxButton() {
  const lightbox = useContext(LightboxContext);
  if (!lightbox) return null;
  const { open, button } = lightbox;
  return (
    <button
      ref={button}
      type="button"
      onClick={open}
      aria-haspopup="dialog"
      className={CAPTION_BUTTON}
    >
      <Maximize2 size={11} strokeWidth={2} aria-hidden />
      Enlarge
      <span className="sr-only">&nbsp;picture</span>
    </button>
  );
}
