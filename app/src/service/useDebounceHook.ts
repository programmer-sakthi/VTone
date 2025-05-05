import { useState, useEffect } from 'react';

function useDebounce<ValueType>(value: ValueType, delayMs: number): ValueType {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebounced(value);
    }, delayMs);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delayMs]);

  return debounced;
}

export default useDebounce;
