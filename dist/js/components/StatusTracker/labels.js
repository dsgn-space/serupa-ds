// src/components/StatusTracker/labels.ts
var en = {
  statusUp: "Up",
  statusDegraded: "Degraded",
  statusDown: "Down",
  statusNone: "No data",
  statusSummary: (percent, days, incidents) => percent + " up over " + (days === 1 ? "1 day" : days.toLocaleString("en") + " days") + ", " + (incidents === 0 ? "no incidents" : incidents === 1 ? "1 incident" : incidents.toLocaleString("en") + " incidents"),
  statusDay: (date, state) => date + ": " + state
};
var id = {
  statusUp: "Aktif",
  statusDegraded: "Terganggu",
  statusDown: "Mati",
  statusNone: "Tidak ada data",
  statusSummary: (percent, days, incidents) => percent + " aktif selama " + days.toLocaleString("id") + " hari, " + (incidents === 0 ? "tanpa insiden" : incidents.toLocaleString("id") + " insiden"),
  statusDay: (date, state) => date + ": " + state
};
export {
  en,
  id
};
//# sourceMappingURL=labels.js.map
