"use client";

import { useSyncExternalStore } from "react";

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

const listeners = new Set<() => void>();
let mediaQueryList: MediaQueryList | null = null;

function getMediaQueryList(): MediaQueryList | null {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return null;
  }
  if (!mediaQueryList) {
    mediaQueryList = window.matchMedia(REDUCED_MOTION_QUERY);
  }
  return mediaQueryList;
}

function handleMediaChange() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void): () => void {
  const mql = getMediaQueryList();
  if (!mql) {
    return () => {};
  }

  if (listeners.size === 0) {
    if (typeof mql.addEventListener === "function") {
      mql.addEventListener("change", handleMediaChange);
    } else {
      mql.addListener(handleMediaChange);
    }
  }

  listeners.add(listener);

  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      if (typeof mql.removeEventListener === "function") {
        mql.removeEventListener("change", handleMediaChange);
      } else {
        mql.removeListener(handleMediaChange);
      }
      mediaQueryList = null;
    }
  };
}

function getSnapshot(): boolean {
  return Boolean(getMediaQueryList()?.matches);
}

function getServerSnapshot(): boolean {
  return false;
}

export function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export function getPrefersReducedMotion(): boolean {
  return getSnapshot();
}
