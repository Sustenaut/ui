// A person's address as one path segment: lowercase, "@" as "[at]" and "." as "[dot]". "[" and
// "]" can't be in an email address, so every slug names exactly one address. The engine has the
// same pair in Python; both are tested against slug-vectors.json.

/** The path segment for an email address, e.g. "john.doe@x.eu" -> "john[dot]doe[at]x[dot]eu". */
export function slugOf(email: string): string {
  return email.trim().toLowerCase().replaceAll("@", "[at]").replaceAll(".", "[dot]");
}

/** The email address a path segment names, or null when it names none. The segment is taken as
 *  sent: "[" and "]" literally or as %5B and %5D, in any case. */
export function emailOf(segment: string): string | null {
  let text: string;
  try {
    text = decodeURIComponent(segment);
  } catch {
    return null;
  }
  const email = text.trim().toLowerCase().replaceAll("[at]", "@").replaceAll("[dot]", ".");
  if (/[[\]\s/]/.test(email)) return null;
  const parts = email.split("@");
  if (parts.length !== 2 || !parts[0] || !parts[1]) return null;
  return email;
}
