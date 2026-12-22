import { useEffect, useState } from 'react';
import { readStorage, writeStorage } from '../utils/storage';

export function useLocalStorage(key, initialValue) {
  const [storedValue, setStoredValue] = useState(() => readStorage(key, initialValue));

  useEffect(() => {
    writeStorage(key, storedValue);
  }, [key, storedValue]);

  return [storedValue, setStoredValue];
}
