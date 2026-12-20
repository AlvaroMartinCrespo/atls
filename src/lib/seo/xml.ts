/**
 * Escapa entidades XML. Necesario en sitemap y RSS cuando se incluyen URLs
 * externas con query params (`&`) u otros caracteres especiales.
 */
export function escapeXml(value: string): string {
  return value.replace(/[&<>'"]/g, (char) => {
    switch (char) {
      case "&":
        return "&amp;";
      case "<":
        return "&lt;";
      case ">":
        return "&gt;";
      case "'":
        return "&apos;";
      case '"':
        return "&quot;";
      default:
        return char;
    }
  });
}
