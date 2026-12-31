export const mapAlert = (event) => ({
  id: event.eventId || "",
  eventId: event.eventId || "",
  watchId: event.watchId || "",
  watchName: event.watchName || "",
  vertical: event.vertical || "",
  changeType: event.changeType || "",
  title: event.title || "",
  summary: event.summary || "",
  url: event.url || "",
  detectedAt: event.detectedAt || "",
});

export const mapMonitor = (monitor) => ({
  id: monitor.watchId || "",
  watchId: monitor.watchId || "",
  name: monitor.name || "",
  vertical: monitor.vertical || "",
  query: monitor.query || "",
  channel: monitor.channel || "",
  intervalMinutes: Number(monitor.intervalMinutes || 0),
  active: Boolean(monitor.active),
  alertsSent: Number(monitor.alertsSent || 0),
  createdAt: monitor.createdAt || "",
});

export const mapCreatedMonitor = (data) => ({
  id: data.watchId || "",
  watchId: data.watchId || "",
  vertical: data.vertical || "",
  query: data.query || "",
  intervalMinutes: Number(data.intervalMinutes || 0),
  channel: data.channel || "",
  plan: data.plan || "",
  sharedSubscribers: Number(data.sharedSubscribers || 0),
});
