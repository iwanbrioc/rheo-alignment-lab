import { useStepBack } from "./ActionLimit";
import React, { useState } from "react";
import { Text } from "react-native";
import type { Coordinate, Portal, PortalInput } from "./types";
import { categories } from "./types";
import { Button, Choice, Field, styles } from "./ui";

type Step = "name" | "description" | "contact" | "review" | "change" | "details" | "category" | "type" | "location" | "latitude" | "longitude";
const categoryLabels = {
  Essentials: "Everyday needs",
  Belonging: "Care & company",
  Learning: "Skills & tools",
  Creativity: "Arts & music",
  Nature: "Gardens & nature",
  Purpose: "Projects & purpose",
};

export function PortalForm({ onSave, onLocate, busy, initial }: {
  initial?: Portal | null;
  onSave: (input: PortalInput) => Promise<void>;
  onLocate: () => Promise<Coordinate | null>;
  busy: boolean;
}) {
  const [step, setStep] = useState<Step>(initial ? "review" : "name");
  const [history, setHistory] = useState<Step[]>([]);
  const [error, setError] = useState("");
  const [name, setName] = useState(initial?.name || "");
  const [description, setDescription] = useState(initial?.description || "");
  const [steward, setSteward] = useState(initial?.steward || "");
  const [category, setCategory] = useState<PortalInput["category"]>(initial?.category || "Essentials");
  const [kind, setKind] = useState<PortalInput["kind"]>(initial?.kind || "Resource");
  const [location, setLocation] = useState<Coordinate | null>(initial?.location ?? null);
  const [lat, setLat] = useState("");
  const [lon, setLon] = useState("");

  function go(next: Step) {
    setHistory([...history, step]);
    setStep(next);
    setError("");
  }
  function back() {
    if (!busy && history.length) {
      setStep(history.at(-1)!);
      setHistory(history.slice(0, -1));
      setError("");
    }
  }
  useStepBack(history.length ? step : false, back);
  function doneEditing() {
    setStep("review");
    setHistory(initial ? [] : ["name", "description", "contact"]);
    setError("");
  }
  function review() {
    if (initial || history.includes("review")) doneEditing();
    else go("review");
  }
  async function submit() {
    setError("");
    try {
      await onSave({ name: name.trim(), description: description.trim(), steward: steward.trim(), category, kind, location, shareable: false });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not save this resource.");
    }
  }
  const going = (next: Step, allowed = true) => <Button disabled={!allowed} label="Continue" onPress={() => go(next)} />;
  return <>
    <Text accessibilityRole="header" style={styles.title}>{initial ? "Edit resource" : "Save a local offer"}</Text>
    {step === "name" && <>
      <Field label="What can you offer?" placeholder="A warm room, shared tools, a caring circle…" value={name} onChangeText={setName} maxLength={70} />
      {going("description", !!name.trim())}
    </>}
    {step === "description" && <>
      <Field label="How can someone access it?" placeholder="What is offered, when and any limits." value={description} onChangeText={setDescription} multiline maxLength={400} />
      {going("contact")}
    </>}
    {step === "contact" && <>
      <Field label="Host or contact (optional)" placeholder="An authorised name, phone number or email" value={steward} onChangeText={setSteward} maxLength={70} />
      <Button label="Review offer" onPress={review} />
    </>}
    {step === "review" && <>
      <Text style={styles.h3}>{name.trim()}</Text>
      {!!description.trim() && <Text style={styles.body}>{description.trim()}</Text>}
      <Text style={styles.small}>{steward.trim() ? "Contact: " + steward.trim() : "No contact provided."}</Text>
      <Text style={styles.small}>{categoryLabels[category]} · {kind}{location ? " · Location included" : ""}</Text>
      <Text style={styles.small}>Saving keeps this on your phone. Share it later only if you choose.</Text>
      <Button disabled={busy} label={busy ? "Saving…" : "Save privately"} onPress={() => void submit()} />
      <Button secondary disabled={busy} label="Change details" onPress={() => go("change")} />
    </>}
    {step === "change" && <>
      <Button label="Edit offer text" onPress={() => go("name")} />
      <Button secondary label="Location, category or type" onPress={() => go("details")} />
    </>}
    {step === "details" && <>
      <Text style={styles.h3}>Optional details</Text>
      <Button label={"Category: " + categoryLabels[category]} onPress={() => go("category")} />
      <Button label={location ? "Review location" : "Add location"} onPress={() => go("location")} />
      <Button label={"Type: " + kind} onPress={() => go("type")} />
    </>}
    {step === "category" && <>
      <Text style={styles.h3}>What does it support?</Text>
      {categories.map((c) => (
        <Choice key={c} selected={category === c} label={categoryLabels[c]} onPress={() => { setCategory(c); back(); }} />
      ))}
    </>}
    {step === "type" && <>
      <Text style={styles.h3}>What kind of offer is it?</Text>
      {(["Place", "People", "Resource", "Activity", "Skill"] as const).map((k) => (
        <Choice key={k} selected={kind === k} label={k} onPress={() => { setKind(k); back(); }} />
      ))}
    </>}
    {step === "location" && <>
      <Text style={styles.h3}>Location is optional</Text>
      <Text style={styles.small}>Attach only a place you have permission to locate.</Text>
      {location && <Text style={styles.body}>{location.latitude}, {location.longitude}</Text>}
      <Button label="Use my approximate location" onPress={() => {
        void onLocate().then((p) => { if (p) setLocation(p); }).catch((e) => setError(String(e)));
      }} />
      <Button secondary label="Enter coordinates" onPress={() => {
        setLat(location ? String(location.latitude) : "");
        setLon(location ? String(location.longitude) : "");
        go("latitude");
      }} />
      {location && <Button secondary label="Remove location" onPress={() => setLocation(null)} />}
    </>}
    {step === "latitude" && <>
      <Field label="Latitude" value={lat} onChangeText={setLat} keyboardType="numbers-and-punctuation" />
      {going("longitude", !!lat.trim() && Number.isFinite(Number(lat)) && Math.abs(Number(lat)) <= 90)}
    </>}
    {step === "longitude" && <>
      <Field label="Longitude" value={lon} onChangeText={setLon} keyboardType="numbers-and-punctuation" />
      <Button label="Keep this location" disabled={!lon.trim() || !Number.isFinite(Number(lon)) || Math.abs(Number(lon)) > 180} onPress={() => {
        setLocation({ latitude: Number(lat), longitude: Number(lon) });
        setHistory(history.slice(0, -2));
        setStep("location");
      }} />
    </>}
    {!!error && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}
  </>;
}
