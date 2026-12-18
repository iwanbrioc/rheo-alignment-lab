import { localDay } from "./calendarEvent.mjs";
export function readGifts(raw) {
  if (raw === null) return null;
  const value = JSON.parse(raw);
  if (
    !Array.isArray(value) ||
    value.length !== 3 ||
    value.some((x) => typeof x !== "string" || x.length > 240)
  )
    throw Error("Invalid gift notes");
  return value;
}
export function planLabel(when, now = new Date()) {
  const date = new Date(now);
  if (when === "Tomorrow") date.setDate(date.getDate() + 1);
  const time = date.toTimeString().slice(0, 5);
  if (when === "Tomorrow") return localDay(date);
  return localDay(date) + (when === "Now" ? " · " : " · After ") + time;
}
export function radioLabel({ active, bluetoothLinks, wifiPeers }) {
  if (!active) return "On this phone · Sharing off";
  if (!bluetoothLinks && !wifiPeers) return "Sharing on · Looking nearby";
  return (
    "Sharing on · " +
    [
      bluetoothLinks && "Bluetooth (" + bluetoothLinks + ")",
      wifiPeers && "Wi-Fi (" + wifiPeers + ")",
    ]
      .filter(Boolean)
      .join(" · ")
  );
}
