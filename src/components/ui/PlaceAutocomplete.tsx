"use client";

import { useEffect, useRef, useState } from "react";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";
import {
  isValidBirthPlace,
  resolveBirthPlaceFromQuery,
} from "@/lib/places/resolve-birth-place";
import type { BirthPlace, PlaceSuggestion } from "@/lib/types/onboarding";

type PlaceAutocompleteProps = {
  value: BirthPlace | null;
  onChange: (place: BirthPlace | null) => void;
  error?: string;
  onQueryChange?: (query: string) => void;
};

export function PlaceAutocomplete({
  value,
  onChange,
  error,
  onQueryChange,
}: PlaceAutocompleteProps) {
  const [query, setQuery] = useState(value?.label ?? "");
  const [suggestions, setSuggestions] = useState<PlaceSuggestion[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isResolving, setIsResolving] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (value?.label && value.label !== query) {
      setQuery(value.label);
    }
  }, [value?.label, query]);

  useEffect(() => {
    if (!query.trim() || query.length < 2) {
      setSuggestions([]);
      return;
    }

    if (value?.label === query) {
      return;
    }

    const controller = new AbortController();
    const timeout = window.setTimeout(async () => {
      setIsLoading(true);
      try {
        const response = await fetch(
          `/api/places?q=${encodeURIComponent(query)}`,
          { signal: controller.signal },
        );
        if (!response.ok) {
          throw new Error("Failed to fetch places");
        }
        const data: unknown = await response.json();
        const nextSuggestions = Array.isArray(data)
          ? (data as PlaceSuggestion[]).filter((item) =>
              isValidBirthPlace({
                label: String(item.label ?? ""),
                latitude: Number(item.latitude),
                longitude: Number(item.longitude),
              }),
            )
          : [];
        setSuggestions(nextSuggestions);
        setIsOpen(nextSuggestions.length > 0);
      } catch (fetchError) {
        if ((fetchError as Error).name !== "AbortError") {
          setSuggestions([]);
          setIsOpen(false);
        }
      } finally {
        setIsLoading(false);
      }
    }, 300);

    return () => {
      controller.abort();
      window.clearTimeout(timeout);
    };
  }, [query, value?.label]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  function updateQuery(next: string) {
    setQuery(next);
    onQueryChange?.(next);
  }

  function handleSelect(suggestion: PlaceSuggestion) {
    const selected = {
      label: suggestion.label.trim(),
      latitude: Number(suggestion.latitude),
      longitude: Number(suggestion.longitude),
    };

    if (!isValidBirthPlace(selected)) {
      return;
    }

    onChange(selected);
    updateQuery(selected.label);
    setSuggestions([]);
    setIsOpen(false);
  }

  async function resolveTypedPlace() {
    if (value || query.trim().length < 2) {
      return value;
    }

    setIsResolving(true);
    try {
      const resolved = await resolveBirthPlaceFromQuery(query);
      if (resolved) {
        onChange(resolved);
        updateQuery(resolved.label);
      }
      return resolved;
    } finally {
      setIsResolving(false);
    }
  }

  return (
    <div ref={containerRef} className="relative">
      <Label htmlFor="birth-place">Place of birth</Label>
      <Input
        id="birth-place"
        value={query}
        placeholder="City, state — e.g. Chandigarh, Punjab"
        autoComplete="off"
        onChange={(event) => {
          updateQuery(event.target.value);
          onChange(null);
        }}
        onBlur={() => {
          void resolveTypedPlace();
        }}
        onFocus={() => {
          if (suggestions.length > 0) {
            setIsOpen(true);
          }
        }}
      />
      <p className="mt-1.5 text-[10px] text-muted">
        {isValidBirthPlace(value)
          ? "Location confirmed."
          : "Pick a city from the list, or type and wait for it to resolve."}
      </p>
      {(isLoading || isResolving) && (
        <p className="mt-2 text-xs text-muted">
          {isResolving ? "Confirming location…" : "Searching places…"}
        </p>
      )}
      {error && <p className="mt-2 text-xs text-danger">{error}</p>}
      {isOpen && suggestions.length > 0 && (
        <ul className="absolute z-20 mt-2 max-h-56 w-full overflow-auto rounded-card border border-line bg-card py-2 shadow-none">
          {suggestions.map((suggestion) => (
            <li key={suggestion.id}>
              <button
                type="button"
                className="w-full px-4 py-3 text-left text-sm text-cream hover:bg-ink-2"
                onMouseDown={(event) => {
                  event.preventDefault();
                  handleSelect(suggestion);
                }}
              >
                {suggestion.label}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export async function resolvePlaceAutocompleteQuery(
  query: string,
  current: BirthPlace | null,
): Promise<BirthPlace | null> {
  if (isValidBirthPlace(current)) {
    return current;
  }
  return resolveBirthPlaceFromQuery(query);
}
