import { useState, useEffect } from 'react';
import { readFromStorage, writeToStorage } from '../utils/storage';

/**
 * Reusable React hook that syncs component state with browser localStorage.
 * @param {string} key
 * @param {*} initialValue
 */
export function useLocalStorage(key, initialValue) {
  const [storedValue, setStoredValue] = useState(() => readFromStorage(key, initialValue));

  useEffect(() => {
    writeToStorage(key, storedValue);
  }, [key, storedValue]);

  return [storedValue, setStoredValue];
}
