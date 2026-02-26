"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useMemo } from "react";

type UseUrlFilterOptions<T extends string> = {
  key: string;
  defaultValue: T;
  allowedValues: readonly T[];
};

function normalizeFilterValue(value: string | null) {
  if (!value) {
    return null;
  }

  return value.replace(/^['"]|['"]$/g, "").trim();
}

function isAllowedFilterValue<T extends string>(
  value: string,
  allowedValues: readonly T[],
): value is T {
  return allowedValues.includes(value as T);
}

export function useUrlFilter<T extends string>({
  key,
  defaultValue,
  allowedValues,
}: UseUrlFilterOptions<T>) {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();

  const activeValue = useMemo(() => {
    const rawValue = normalizeFilterValue(searchParams.get(key));
    if (!rawValue || !isAllowedFilterValue(rawValue, allowedValues)) {
      return defaultValue;
    }

    return rawValue;
  }, [allowedValues, defaultValue, key, searchParams]);

  const setActiveValue = useCallback(
    (nextValue: T) => {
      const params = new URLSearchParams(searchParams.toString());

      if (nextValue === defaultValue) {
        params.delete(key);
      } else {
        params.set(key, nextValue);
      }

      const nextQuery = params.toString();
      const nextUrl = nextQuery ? `${pathname}?${nextQuery}` : pathname;

      router.replace(nextUrl, { scroll: false });
    },
    [defaultValue, key, pathname, router, searchParams],
  );

  return [activeValue, setActiveValue] as const;
}
