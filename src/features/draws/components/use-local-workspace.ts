"use client";

import { useMemo, useSyncExternalStore } from "react";
import { parseWorkspace, type LocalWorkspace } from "../domain/local-workspace";

const storageKey = "amigo-secreto:local-workspace:v1";
const updateEvent = "amigo-secreto:workspace-updated";

function subscribe(listener: () => void) {
  window.addEventListener("storage", listener);
  window.addEventListener(updateEvent, listener);
  return () => {
    window.removeEventListener("storage", listener);
    window.removeEventListener(updateEvent, listener);
  };
}

function readSnapshot(): string | null {
  try {
    return window.localStorage.getItem(storageKey);
  } catch {
    return null;
  }
}

function serverSnapshot(): null {
  return null;
}

export function readWorkspace(): LocalWorkspace | null {
  return parseWorkspace(readSnapshot());
}

export function saveWorkspace(workspace: LocalWorkspace): boolean {
  try {
    window.localStorage.setItem(storageKey, JSON.stringify(workspace));
    window.dispatchEvent(new Event(updateEvent));
    return true;
  } catch {
    return false;
  }
}

export function useLocalWorkspace() {
  const raw = useSyncExternalStore(subscribe, readSnapshot, serverSnapshot);
  return useMemo(() => parseWorkspace(raw), [raw]);
}

const subscribeHydration = () => () => {};
const clientReady = () => true;
const serverReady = () => false;

export function useWorkspaceReady() {
  return useSyncExternalStore(subscribeHydration, clientReady, serverReady);
}
