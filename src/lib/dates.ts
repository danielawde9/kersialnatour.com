const beirut = new Intl.DateTimeFormat("ar-LB", {
  dateStyle: "long",
  timeZone: "Asia/Beirut",
});

// A date without a time is a calendar day, so read it at noon in Beirut.
export const readableDate = (date: string) =>
  beirut.format(new Date(date.length === 10 ? `${date}T12:00:00+02:00` : date));

export const latest = (dates: string[]) =>
  dates.reduce((a, b) => (new Date(b) > new Date(a) ? b : a));
