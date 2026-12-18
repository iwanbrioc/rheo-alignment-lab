import { useStepBack } from "./ActionLimit";
import React, { useState } from "react";
import { Text } from "react-native";
import type { Coordinate, Portal, PortalInput } from "./types";
import { categories } from "./types";
import { Button, Choice, Field, styles } from "./ui";
export function PortalForm({
  onSave,
  onLocate,
  busy,
  initial,
}: {
  initial?: Portal | null;
  onSave: (input: PortalInput) => Promise<void>;
  onLocate: () => Promise<Coordinate | null>;
  busy: boolean;
}) {
  const [name, setName] = useState(initial?.name || ""),
    [description, setDescription] = useState(initial?.description || ""),
    [category, setCategory] = useState<PortalInput["category"]>(
      initial?.category || "Essentials",
    ),
    [kind, setKind] = useState<PortalInput["kind"]>(initial?.kind || "Resource"),
    [steward, setSteward] = useState(initial?.steward || ""),
    [lat, setLat] = useState(
      initial?.location ? String(initial.location.latitude) : "",
    ),
    [lon, setLon] = useState(
      initial?.location ? String(initial.location.longitude) : "",
    ),
    [error, setError] = useState(""),
    [advanced, setAdvanced] = useState<null | "menu" | "category" | "location" | "type">(null);
  useStepBack(advanced ?? false, () => setAdvanced(advanced === "menu" ? null : "menu"));
  async function submit() {
    setError("");
    try {
      const hasLat = lat.trim() !== "",
        hasLon = lon.trim() !== "";
      if (hasLat !== hasLon)
        throw new Error(
          "Supply both latitude and longitude, or leave both blank.",
        );
      const location = hasLat
        ? { latitude: Number(lat), longitude: Number(lon) }
        : null;
      if (
        location &&
        (!Number.isFinite(location.latitude) ||
          Math.abs(location.latitude) > 90 ||
          !Number.isFinite(location.longitude) ||
          Math.abs(location.longitude) > 180)
      )
        throw new Error("Enter valid geographic coordinates.");
      await onSave({
        name: name.trim(),
        description: description.trim(),
        category,
        kind,
        steward: steward.trim(),
        shareable: false,
        location,
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not save this resource.");
    }
  }
  const categoryLabels = {
    Essentials: "Everyday needs",
    Belonging: "Care & company",
    Learning: "Skills & tools",
    Creativity: "Arts & music",
    Nature: "Gardens & nature",
    Purpose: "Projects & purpose",
  };
  return (
    <>
      <Text style={styles.title}>
        {initial ? "Edit resource" : "Save a local offer"}
      </Text>
      {!advanced && <>
      <Text style={styles.body}>
        A place, something useful, a skill or an invitation.
      </Text>
      <Field
        label="What can you offer?"
        placeholder="A warm room, shared tools, a caring circle…"
        value={name}
        onChangeText={setName}
        maxLength={70}
      />
      <Field
        label="How can someone access it?"
        placeholder="What is offered, when, any limits, and how to get in touch."
        value={description}
        onChangeText={setDescription}
        multiline
        maxLength={400}
      />
      <Field
        label="Host or contact · optional"
        placeholder="A name, phone number or email you may share"
        value={steward}
        onChangeText={setSteward}
        maxLength={70}
      />
        <Button secondary label="Optional details" onPress={() => setAdvanced("menu")} />
        <Text style={styles.small}>Saved only on this phone. Share it later from its details if you choose.</Text>
      </>}
      {advanced === "menu" && <>
        <Text style={styles.h3}>Optional details</Text>
        <Button label={"Category: " + categoryLabels[category]} onPress={() => setAdvanced("category")} />
        <Button label={lat && lon ? "Review location" : "Add location"} onPress={() => setAdvanced("location")} />
        <Button label={"Type: " + kind} onPress={() => setAdvanced("type")} />
      </>}
      {advanced === "category" && <>
        <Text style={styles.h3}>What does it support?</Text>
        {categories.map((c) => (
          <Choice key={c} selected={category === c} label={categoryLabels[c]} onPress={() => {setCategory(c); setAdvanced("menu");}} />
        ))}
      </>}
      {advanced === "type" && <>
        <Text style={styles.h3}>What kind of offer is it?</Text>
        {(["Place", "People", "Resource", "Activity", "Skill"] as const).map((k) => (
          <Choice key={k} selected={kind === k} label={k} onPress={() => {setKind(k); setAdvanced("menu");}} />
        ))}
      </>}
      {advanced === "location" && <>
        <Text style={styles.h3}>Location is optional</Text>
        <Text style={styles.small}>Attach only a place you have permission to locate.</Text>
        <Field label="Latitude" value={lat} onChangeText={setLat} keyboardType="numbers-and-punctuation" />
        <Field label="Longitude" value={lon} onChangeText={setLon} keyboardType="numbers-and-punctuation" />
        <Button secondary label="Use my approximate location" onPress={() => {
          void onLocate().then((p) => {
            if (p) {setLat(String(p.latitude)); setLon(String(p.longitude));}
          }).catch((e) => setError(String(e)));
        }} />
        {!!(lat || lon) && <Button secondary label="Remove location" onPress={() => {setLat(""); setLon("");}} />}
      </>}
      {error ? (
        <Text accessibilityRole="alert" style={styles.error}>
          {error}
        </Text>
      ) : null}
      {!advanced && <Button
        disabled={busy}
        priority={30}
        label={busy ? "Saving…" : "Save privately"}
        onPress={() => {
          void submit();
        }}
      />}
    </>
  );
}
