/**
 * The one rule for what a username may be.
 *
 * `store-users`, `get-user`, and the user page each decide whether a handle is
 * usable before they act on it. Each site used to keep its own copy, and the
 * copies drifted: the API rejected a handle longer than 100 characters while
 * the page accepted it and rendered whatever arrived into its title and
 * heading.
 *
 * Keep this module free of imports. The user page is a client component and
 * cannot load `lib/api/validation.ts`, which reaches `next/server`.
 * @source
 */

/**
 * Longest handle the store endpoint accepts, and the longest that may reach a
 * page title. AniList handles are far shorter; the bound exists so an
 * arbitrarily long string is never rendered.
 * @source
 */
const MAX_USERNAME_LENGTH = 100;

/** Letters, digits, underscore, hyphen, and the spaces AniList allows. @source */
const USERNAME_PATTERN = /^[a-zA-Z0-9_\-\s]*$/;

/**
 * Decides whether a value may be used as an AniList handle.
 *
 * The value is trimmed before it is measured, so a handle that arrives with
 * surrounding whitespace is accepted and an empty result is not.
 *
 * The predicate form matters at the call sites: a caller that reads a query
 * parameter gets `string | null` and, once the check passes, can pass the
 * value on without a second test.
 *
 * @param value - Candidate handle, possibly absent or not a string.
 * @returns True when the value is a usable handle.
 * @source
 */
export function isValidUsername(value: unknown): value is string {
  if (typeof value !== "string") return false;
  const trimmed = value.trim();
  if (trimmed.length === 0 || trimmed.length > MAX_USERNAME_LENGTH)
    return false;
  return USERNAME_PATTERN.test(trimmed);
}
