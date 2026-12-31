"use client";

import { RadioGroup } from "radix-ui";

import { textTypeIds, textTypes } from "../lib/text-types";
import { type TextType } from "../lib/types";

export function TypePicker({
  value,
  disabled,
  onChange,
}: {
  value: TextType;
  disabled: boolean;
  onChange: (type: TextType) => void;
}) {
  return (
    <RadioGroup.Root
      value={value}
      disabled={disabled}
      onValueChange={(next) => onChange(next as TextType)}
      aria-label="Kind of text"
      className="grid w-full grid-cols-2 gap-1.5 sm:flex sm:w-auto"
    >
      {textTypeIds.map((id) => (
        <RadioGroup.Item
          key={id}
          value={id}
          className="h-9 rounded-md border border-input px-3 text-sm font-medium transition-colors outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-60 data-[state=checked]:border-primary data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground max-lg:h-11"
        >
          {textTypes[id].label}
        </RadioGroup.Item>
      ))}
    </RadioGroup.Root>
  );
}
