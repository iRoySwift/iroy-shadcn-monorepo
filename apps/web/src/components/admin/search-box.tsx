"use client";

import React, { useRef } from "react";

export type SearchField = {
  key: string;
  label: string;
  placeholder?: string;
};

type Props = {
  fields: SearchField[];
  onSubmit?: (values: Record<string, string>) => void;
  onReset?: () => void;
  actions?: {
    query?: string;
    reset?: string;
  };
};

export function SearchBox({ fields, onSubmit, onReset, actions }: Props) {
  const formRef = useRef<HTMLFormElement>(null);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!onSubmit) return;
    const formData = new FormData(event.currentTarget);
    const values: Record<string, string> = {};
    fields.forEach(field => {
      const raw = (formData.get(field.key) as string) || "";
      values[field.key] = raw.trim();
    });
    onSubmit(values);
  };

  const handleReset = () => {
    formRef.current?.reset();
    onReset?.();
  };

  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit}
      className="border-border/50 bg-muted/40 rounded-xl border">
      <div className="grid gap-3 p-4 md:grid-cols-3">
        {fields.map(field => (
          <div key={field.key}>
            <input
              name={field.key}
              className="border-border bg-background w-full rounded-md border px-3 py-2 text-sm"
              placeholder={field.placeholder}
            />
          </div>
        ))}
      </div>
      <div className="border-border/50 flex flex-wrap gap-2 border-t px-4 py-3">
        <button className="bg-primary text-primary-foreground rounded-md px-3 py-2 text-sm">
          {actions?.query ?? "查询"}
        </button>
        <button
          type="button"
          className="border-border rounded-md border px-3 py-2 text-sm"
          onClick={handleReset}>
          {actions?.reset ?? "重置"}
        </button>
      </div>
    </form>
  );
}
