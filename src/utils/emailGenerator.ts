/**
 * Test Data Utilities
 *
 * Generates test data consistently.
 */

/**
 * Generates a unique email address using timestamp
 * @returns Unique email in format: test-<timestamp>@example.com
 */
export const generateUniqueEmail = (): string => {
  const timestamp = Date.now();
  return `test-${timestamp}@example.com`;
};
