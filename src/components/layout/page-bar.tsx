"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";

type PageBarSlots = {
  leading: HTMLElement | null;
  trailing: HTMLElement | null;
};

const PageBarSlotContext = createContext<PageBarSlots>({ leading: null, trailing: null });

export function PageBarSlotProvider({ children }: { children: ReactNode }) {
  const [leading, setLeading] = useState<HTMLElement | null>(null);
  const [trailing, setTrailing] = useState<HTMLElement | null>(null);

  return (
    <PageBarSlotContext.Provider value={{ leading, trailing }}>
      <PageBarSlotSetContext.Provider value={{ setLeading, setTrailing }}>{children}</PageBarSlotSetContext.Provider>
    </PageBarSlotContext.Provider>
  );
}

const PageBarSlotSetContext = createContext<{
  setLeading: (node: HTMLElement | null) => void;
  setTrailing: (node: HTMLElement | null) => void;
}>({
  setLeading: () => {},
  setTrailing: () => {},
});

export function PageBarLeadingSlot({ className }: { className?: string }) {
  const { setLeading } = useContext(PageBarSlotSetContext);
  return <div ref={setLeading} className={className} />;
}

export function PageBarTrailingSlot({ className }: { className?: string }) {
  const { setTrailing } = useContext(PageBarSlotSetContext);
  return <div ref={setTrailing} className={className} />;
}

export function PageBarActions({ leading, trailing }: { leading?: ReactNode; trailing?: ReactNode }) {
  const slots = useContext(PageBarSlotContext);
  return (
    <>
      {slots.leading && leading ? createPortal(leading, slots.leading) : null}
      {slots.trailing && trailing ? createPortal(trailing, slots.trailing) : null}
    </>
  );
}
