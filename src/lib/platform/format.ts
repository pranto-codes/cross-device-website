const number = new Intl.NumberFormat("en-US");
const dateFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});
export const num = (n: number) => number.format(n);
export const usd = (n: number) => `$${n.toFixed(2)}`;
export const day = (iso: string) => dateFormat.format(new Date(iso));
