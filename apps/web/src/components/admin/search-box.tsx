"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";

export type SearchField = {
  key: string;
  label: string;
  placeholder?: string;
  type?: "text" | "select";
  options?: { label: string; value: string }[];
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
  const uniqueFields = useMemo(() => {
    const seen = new Set<string>();
    return fields.filter(field => {
      if (seen.has(field.key)) return false;
      seen.add(field.key);
      return true;
    });
  }, [fields]);
  const [values, setValues] = useState<Record<string, string>>({});

  useEffect(() => {
    setValues(prev => {
      const next: Record<string, string> = {};
      uniqueFields.forEach(field => {
        next[field.key] = prev[field.key] ?? "";
      });
      return next;
    });
  }, [uniqueFields]);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!onSubmit) return;
    const trimmed: Record<string, string> = {};
    uniqueFields.forEach(field => {
      trimmed[field.key] = (values[field.key] ?? "").trim();
    });
    onSubmit(trimmed);
  };

  const handleReset = () => {
    formRef.current?.reset();
    setValues(
      uniqueFields.reduce(
        (acc, field) => ({ ...acc, [field.key]: "" }),
        {} as Record<string, string>
      )
    );
    onReset?.();
  };

  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit}
      className="border-border/50 bg-muted/40 rounded-xl border">
      <div className="grid gap-3 p-4 md:grid-cols-3">
        {uniqueFields.map(field => (
          <div key={field.key}>
            {field.type === "select" && field.options ? (
              <div className="relative">
                <select
                  name={field.key}
                  value={values[field.key] ?? ""}
                  onChange={event =>
                    setValues(prev => ({
                      ...prev,
                      [field.key]: event.target.value,
                    }))
                  }
                  className="border-border bg-background w-full rounded-md border px-3 py-2 pr-14 text-sm">
                  <option value="">{field.placeholder ?? field.label}</option>
                  {field.options.map(option => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
                {(values[field.key] ?? "") !== "" && (
                  <button
                    type="button"
                    className="text-muted-foreground hover:text-foreground absolute top-1/2 right-2 -translate-y-1/2 text-xs"
                    onClick={() =>
                      setValues(prev => ({ ...prev, [field.key]: "" }))
                    }>
                    清除
                  </button>
                )}
              </div>
            ) : (
              <input
                name={field.key}
                value={values[field.key] ?? ""}
                onChange={event =>
                  setValues(prev => ({
                    ...prev,
                    [field.key]: event.target.value,
                  }))
                }
                className="border-border bg-background w-full rounded-md border px-3 py-2 text-sm"
                placeholder={field.placeholder ?? field.label}
              />
            )}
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
