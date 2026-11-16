/**
 * What a person must type to delete a project: its code, e.g. `PRJ-0016`.
 *
 * The code, not the merchant name, because it is short, has no punctuation to
 * get wrong, and is the one thing that names exactly this project - two
 * projects can share a merchant name, never a code. Case and surrounding
 * spaces are forgiven; anything else is not. Used by the dialog (to enable the
 * button) and by the server (which never trusts the dialog).
 */
export function matchesDeleteConfirmation(typed: string, code: string): boolean {
  return typed.trim().toUpperCase() === code.trim().toUpperCase();
}
