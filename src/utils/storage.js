/**
 * Safely reads and parses JSON data from browser localStorage.
 * @param {string} key
 * @param {*} fallbackValue
 * @returns {*}
 */
export function readFromStorage(key, fallbackValue = null) {
  try {
    const rawValue = window.localStorage.getItem(key);
    if (rawValue === null) {
      return fallbackValue;
    }
    return JSON.parse(rawValue);
  } catch (error) {
    console.error(`Failed to read key "${key}" from localStorage:`, error);
    return fallbackValue;
  }
}

/**
 * Safely serializes and stores JSON data in browser localStorage.
 * @param {string} key
 * @param {*} value
 */
export function writeToStorage(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error(`Failed to write key "${key}" to localStorage:`, error);
  }
}
