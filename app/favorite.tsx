"use client";

import { Heart } from "lucide-react";
import { useState, useSyncExternalStore } from "react";
import type { Recipe } from "@/lib/catalog";

const key = "family-recipes:favorites";
const change = "family-recipes:change";

function subscribe(update: () => void) {
  window.addEventListener("storage", update);
  window.addEventListener(change, update);
  return () => {
    window.removeEventListener("storage", update);
    window.removeEventListener(change, update);
  };
}

function snapshot() {
  try { return localStorage.getItem(key) ?? "[]"; }
  catch { return "[]"; }
}

export function useFavorites() {
  const data = useSyncExternalStore(subscribe, snapshot, () => "[]");
  try {
    const value = JSON.parse(data);
    if (Array.isArray(value)) return new Set<string>(value);
  } catch { /* An invalid device record can be replaced on the next save. */ }
  return new Set<string>();
}

export function Favorite({ recipe, label = false }: { recipe: Recipe; label?: boolean }) {
  const saved = useFavorites();
  const active = saved.has(recipe.id);
  const [failed, setFailed] = useState(false);
  function toggle() {
    if (active) saved.delete(recipe.id);
    else saved.add(recipe.id);
    try {
      localStorage.setItem(key, JSON.stringify([...saved]));
      window.dispatchEvent(new Event(change));
      setFailed(false);
    } catch { setFailed(true); }
  }
  return <>
    <button className={label ? "action save" : "heart"} type="button" onClick={toggle}
      aria-label={"Favorite " + recipe.title} aria-pressed={active}>
      <Heart aria-hidden size={21} fill={active ? "currentColor" : "none"} />
      {label && (active ? "Favorited" : "Favorite")}
    </button>
    {failed && <div className="storageError" role="alert">Couldn’t save favorites. Allow storage in this browser.</div>}
  </>;
}
