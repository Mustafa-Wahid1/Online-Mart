import { useEffect, useRef, useState } from "react";

/**
 * Returns `value` after it has stopped changing for `delay` ms.
 * `onDebounced` (optional) runs each time the debounced value updates,
 * e.g. to reset a page number: `useDebouncedValue(q, 350, () => setPage(1))`.
 */
export function useDebouncedValue<T>(value: T, delay = 350, onDebounced?: (v: T) => void): T {
  const [debounced, setDebounced] = useState(value);
  const cb = useRef(onDebounced);
  cb.current = onDebounced;
  useEffect(() => {
    const t = setTimeout(() => {
      setDebounced(value);
      cb.current?.(value);
    }, delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return debounced;
}
