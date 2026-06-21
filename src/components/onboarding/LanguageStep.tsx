"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

const LANGUAGES = [
  { id: "en", label: "English", className: "" },
  { id: "hi", label: "हिंदी", className: "font-devanagari" },
  { id: "pa", label: "ਪੰਜਾਬੀ", className: "font-gurmukhi" },
] as const;

type LanguageStepProps = {
  onContinue: (language: string) => void;
};

export function LanguageStep({ onContinue }: LanguageStepProps) {
  const [selected, setSelected] = useState("en");

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-lg flex-col bg-ink px-4 py-[15px]">
      <h1 className="mt-[18px] text-base font-semibold text-cream">
        Choose your language
      </h1>
      <p className="mt-1 text-xs text-muted">Change anytime in Settings.</p>

      <div className="mt-5 space-y-2">
        {LANGUAGES.map((language) => (
          <button
            key={language.id}
            type="button"
            onClick={() => setSelected(language.id)}
            className="w-full text-left"
          >
            <Card
              selected={selected === language.id}
              className={[
                "flex items-center justify-between px-3 py-3 text-xs",
                language.className,
              ].join(" ")}
            >
              <span>{language.label}</span>
              {selected === language.id ? (
                <span className="h-[5px] w-[5px] rounded-pill bg-success" />
              ) : null}
            </Card>
          </button>
        ))}
      </div>

      <div className="mt-auto pt-8">
        <Button fullWidth onClick={() => onContinue(selected)}>
          Continue
        </Button>
      </div>
    </div>
  );
}
