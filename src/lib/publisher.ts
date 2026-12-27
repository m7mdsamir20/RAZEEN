/**
 * The name shown as the publisher of a listing or a request.
 *
 * Anything a company admin publishes belongs to the company, whichever admin
 * account it was posted from, so the account's own name never appears on it.
 */
export function publisherName(
  item: { publisherType: string; user: { name: string } },
  companyName: string
): string {
  return item.publisherType === "COMPANY" ? companyName : item.user.name;
}
