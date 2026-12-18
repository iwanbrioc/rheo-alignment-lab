import React, { useState } from "react";
import * as Calendar from "expo-calendar/legacy";
import { calendarEvent, localDay } from "./calendarEvent.mjs";
import { Text } from "react-native";
import type { MeshState } from "./types";
import { myPathSessions, pathHasOverlap } from "./model.mjs";
import { useStepBack } from "./ActionLimit";
import { Button, Card, Field, styles } from "./ui";

export function Matrix({ state, onToggle, onPropose }: {
  state: MeshState;
  onToggle: (id: string) => void;
  onPropose: () => void;
}) {
  const [view, setView] = useState<"menu" | "browse" | "saved">("menu");
  const [selected, setSelected] = useState("");
  const [day, setDay] = useState(() => localDay());
  const [calendarMessage, setCalendarMessage] = useState("");
  const [adding, setAdding] = useState(false);
  const activity = state.sessions.find((s) => s.id === selected);
  useStepBack(selected || (view === "menu" ? false : view), () => {
    if (!adding) {
      if (selected) setSelected("");
      else setView("menu");
    }
  });

  async function addToCalendar(session: MeshState["sessions"][number]) {
    if (adding) return;
    setAdding(true);
    setCalendarMessage("");
    try {
      await Calendar.createEventInCalendarAsync(calendarEvent(session, day));
      setCalendarMessage("Calendar editor closed. Check your calendar to see what you saved.");
    } catch (error) {
      setCalendarMessage(error instanceof Error ? error.message : String(error));
    } finally {
      setAdding(false);
    }
  }

  if (activity) {
    const saved = state.myPath.includes(activity.id);
    return <Card>
      <Text accessibilityRole="header" style={styles.h3}>{activity.title}</Text>
      <Text style={styles.body}>{activity.start}–{activity.end} · {activity.space}</Text>
      {activity.demo && <Text style={styles.small}>Example, not a real booking.</Text>}
      {activity.description && <Text style={styles.body}>{activity.description}</Text>}
      <Button label={saved ? "Remove from my plan" : "Add to my plan"} onPress={() => onToggle(activity.id)} />
      {saved && <>
        <Field label="Calendar date (YYYY-MM-DD)" value={day} onChangeText={setDay} maxLength={10} />
        <Text style={styles.small}>Review the date and time in your calendar before saving. Removing it here does not delete a calendar entry.</Text>
        <Button secondary disabled={adding} label={activity.demo ? "Preview sample in calendar" : "Add to calendar"} onPress={() => void addToCalendar(activity)} />
      </>}
      {!!calendarMessage && <Text accessibilityLiveRegion="polite" style={styles.body}>{calendarMessage}</Text>}
      {pathHasOverlap(state) && <Text style={styles.small}>Some of your chosen activities overlap.</Text>}
    </Card>;
  }

  const activities = view === "saved" ? myPathSessions(state) : [...state.sessions].sort((a, b) => a.start.localeCompare(b.start));
  return <>
    <Text accessibilityRole="header" style={styles.title}>{view === "saved" ? "Planned activities" : "Activities"}</Text>
    <Text style={styles.body}>See what’s happening and choose what to add to your plan. This does not book a place.</Text>
    {view === "menu" ? <>
      <Button label="Browse activities" onPress={() => setView("browse")} />
      <Button label="See planned activities" secondary onPress={() => setView("saved")} />
      <Button label="Propose an activity" secondary onPress={onPropose} />
    </> : <>
      {!activities.length && <Text style={styles.body}>{view === "saved" ? "No activities planned yet." : "No activities saved yet."}</Text>}
      {activities.map((item) => <Button key={item.id} secondary label={item.start + " · " + item.title + (item.demo ? " (example)" : "")} onPress={() => setSelected(item.id)} />)}
    </>}
  </>;
}
