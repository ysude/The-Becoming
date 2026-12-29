export const isoDate = (date: Date) => date.toISOString().slice(0, 10);
export function addDays(date: string, n: number) {
  const d = new Date(date + "T12:00:00Z");
  d.setUTCDate(d.getUTCDate() + n);
  return isoDate(d);
}
export const cycleDates = Array.from({ length: 90 }, (_, i) =>
  addDays("2027-01-01", i),
);
export function scheduled(date: string) {
  const weekday = new Date(date + "T12:00:00Z").getUTCDay();
  return (
    date >= "2027-01-04" &&
    date <= "2027-05-20" &&
    (weekday === 1 || weekday === 6)
  );
}
export const sessionDates = Array.from({ length: 140 }, (_, i) =>
  addDays("2027-01-01", i),
).filter(scheduled);
export const todayLocal = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
export const formatDate = (date: string) =>
  new Date(date + "T12:00:00Z").toLocaleDateString("tr-TR", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
