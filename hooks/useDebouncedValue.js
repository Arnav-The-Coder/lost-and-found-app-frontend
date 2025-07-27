import { useState, useEffect } from "react";

export default function useDebouncedValue(value, delay = 300) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    // Cleanup timeout if the value changes before the delay ends.
    return () => clearTimeout(handler);
  }, [value, delay]);

  return debouncedValue;
}
