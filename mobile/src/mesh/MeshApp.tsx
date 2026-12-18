import "./runtime";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Keyboard,
  Linking,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Share,
  Text,
  View,
} from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import * as Location from "expo-location";
import type { Coordinate, MeshState, Portal } from "./types";
import { categories } from "./types";
import {
  connect,
  editPortal,
  newPortal,
  portalConnections,
  proposeSession,
  togglePath,
} from "./model.mjs";
import { mergeMesh, sharedMesh } from "./exchange.mjs";
import {
  makePortalToken,
  parsePortalToken,
  mergeReceivedPortal,
} from "./bitchat-carrier.mjs";
import { emptyMesh, loadMesh, sampleState, saveMesh } from "./storage";
import { pickMesh, shareMesh } from "./fileExchange";
import { ActionCardItem, Button, Card, Choice, Field, palette, styles } from "./ui";
import { ActionLimit } from "./ActionLimit";
import { Brand } from "./Brand";
import { Gifts } from "./Gifts";
import { QuickPlans } from "./QuickPlans";
import { NeighbourhoodProjects } from "./NeighbourhoodProjects";
import { radioLabel } from "./welcome.mjs";
import { Home } from "./Home";
import { TrustHome } from "./TrustHome";
import { Mycelium } from "./Mycelium";
import { GeographicMap } from "./GeographicMap";
import { useMeshSync } from "./sync/useMeshSync";
import { SyncPanel } from "./sync/SyncPanel";
import { Matrix } from "./Matrix";
import { PortalForm } from "./PortalForm";
import { ConnectionForm, SessionForm } from "./RelationshipForms";

type Tab = "home" | "mycelium" | "portals" | "matrix" | "exchange";
type Form = "portal" | "connection" | "session" | null;
export default function MeshApp() {
  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.screen}>
        <StatusBar style="dark" />
        <Contents />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
function Contents() {
  const [mapSearch, setMapSearch] = useState(false);
  const [shareView, setShareView] = useState<"menu" | "nearby" | "files" | "map-file" | "token" | "device" | "backup">("menu");
  const [planView, setPlanView] = useState<"menu" | "private" | "activities">("menu");
  const [deck, setDeck] = useState<"edit" | null>(null);
  const closeDeck = useCallback(() => setDeck(null), []);
  const [section, setSection] = useState<"menu" | "find-menu" | "find" | "meet" | "ready" | "projects-menu" | "projects" | "plan-menu" | "more" | "about" | "ideas">(
    "menu",
  );
  const [state, setState] = useState<MeshState | null>(null),
    [error, setError] = useState(""),
    [message, setMessage] = useState(""),
    [busy, setBusy] = useState(false),
    [tab, setTab] = useState<Tab>("home"),
    [form, setForm] = useState<Form>(null),
    [editing, setEditing] = useState<Portal | null>(null),
    [selected, setSelected] = useState<string | null>(null),
    [mode, setMode] = useState<"network" | "map">("network"),
    [position, setPosition] = useState<Coordinate | null>(null),
    [query, setQuery] = useState(""),
    [category, setCategory] = useState<string>("All"),
    [tokenInput, setTokenInput] = useState(""),
    [managePortal, setManagePortal] = useState(false);
  const mainScroll = useRef<ScrollView>(null),
    detailScroll = useRef<ScrollView>(null);
  useEffect(() => {
    setManagePortal(false);
    detailScroll.current?.scrollTo({ y: 0, animated: false });
  }, [selected]);
  useEffect(() => {
    mainScroll.current?.scrollTo({ y: 0, animated: false });
  }, [tab, section, deck]);
  const current = useRef<MeshState | null>(null),
    locked = useRef(false),
    locating = useRef(false);
  const load = useCallback(async () => {
    setError("");
    try {
      const next = await loadMesh();
      current.current = next;
      setState(next);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  }, []);
  useEffect(() => {
    void load();
  }, [load]);
  function notify(e: unknown) {
    setMessage(e instanceof Error ? e.message : String(e));
  }
  async function commit(update: (current: MeshState) => MeshState) {
    if (locked.current) throw new Error("Please wait for the current save.");
    if (!current.current) throw new Error("The saved map is not available.");
    locked.current = true;
    setBusy(true);
    try {
      const next = update(current.current);
      await saveMesh(next);
      current.current = next;
      setState(next);
    } finally {
      locked.current = false;
      setBusy(false);
    }
  }
  const sync = useMeshSync(state, commit);
  async function locate(): Promise<Coordinate | null> {
    if (locating.current) return null;
    locating.current = true;
    setMessage("Requesting foreground location…");
    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
      const permission = await Location.requestForegroundPermissionsAsync();
      if (permission.status !== "granted")
        throw new Error(
          "Location permission was not granted. You can continue without it or enter a portal’s coordinates yourself.",
        );
      const result = await Promise.race([
        Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        }),
        new Promise<never>((_, reject) => {
          timer = setTimeout(
            () =>
              reject(
                new Error(
                  "No location fix arrived. Try again or enter coordinates manually.",
                ),
              ),
            15000,
          );
        }),
      ]);
      const p = {
        latitude: Math.round(result.coords.latitude * 1000) / 1000,
        longitude: Math.round(result.coords.longitude * 1000) / 1000,
      };
      setPosition(p);
      setMessage(
        "Your approximate location is on this device only. It is not attached to a resource unless you save it there.",
      );
      return p;
    } catch (e) {
      notify(e);
      return null;
    } finally {
      if (timer) clearTimeout(timer);
      locating.current = false;
    }
  }
  async function replaceWithSample() {
    const area = position ?? (await locate());
    await commit(() => sampleState());
    setTab("mycelium");
    setSelected(null);
    setMode(area ? "map" : "network");
    setMessage(
      "Illustrative sample loaded. With location allowed, fictional examples are overlaid around your approximate area; they are not real local listings.",
    );
  }
  function sample() {
    if (state?.portals.length)
      Alert.alert(
        "Replace this local mesh with the sample?",
        "Your current resources and scheduled activities would be replaced. Make a private backup first if you need them. Older Rheo decision notes are unaffected.",
        [
          { text: "Cancel", style: "cancel" },
          {
            text: "Load sample",
            onPress: () => {
              void replaceWithSample().catch(notify);
            },
          },
        ],
      );
    else void replaceWithSample().catch(notify);
  }
  async function importFile() {
    if (busy) return;
    setBusy(true);
    try {
      const incoming = await pickMesh();
      if (!incoming) return;
      setBusy(false);
      await commit((s) => mergeMesh(s, incoming));
      setMessage(
        "Map merged. Received claims and locations are unverified; check with the steward before relying on them. My Day was kept private.",
      );
    } catch (e) {
      notify(e);
    } finally {
      setBusy(false);
    }
  }
  async function restoreBackup() {
    try {
      const backup = await pickMesh();
      if (!backup) return;
      Alert.alert(
        "Restore your private mesh?",
        `This replaces the current mesh with ${backup.portals.length} resources and ${backup.myPath.length} chosen activities. Restore only your own trusted backup. Earlier Rheo notes are unaffected.`,
        [
          { text: "Cancel", style: "cancel" },
          {
            text: "Restore backup",
            onPress: () => {
              void commit(() => backup)
                .then(() => {
                  setSelected(null);
                  setMessage("Private backup restored.");
                })
                .catch(notify);
            },
          },
        ],
      );
    } catch (e) {
      notify(e);
    }
  }
  function privateBackup() {
    Alert.alert(
      "Back up private information?",
      "This file includes private resources, exact coordinates you entered, and My Day. Share or store it only somewhere you trust.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Create private backup",
          onPress: () => {
            if (state) void shareMesh(state, true).catch(notify);
          },
        },
      ],
    );
  }
  async function shareToken(portal: Portal) {
    try {
      const token = makePortalToken(portal);
      await Share.share({ message: token.text, title: "Rheo resource token" });
    } catch (e) {
      notify(e);
    }
  }
  async function receiveToken() {
    try {
      const portal = parsePortalToken(tokenInput);
      await commit((s) => mergeReceivedPortal(s, portal).state);
      setTokenInput("");
      setMessage(
        "Portal token imported as an unverified, private claim. It contains no geographic coordinates.",
      );
    } catch (e) {
      notify(e);
    }
  }
  function removePortal(portal: Portal) {
    Alert.alert(
      "Remove this resource?",
      "Its connections and activities will also be removed from this local mesh. Distributed copies cannot be erased remotely.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Remove",
          style: "destructive",
          onPress: () => {
            void commit((s) => {
              const sessions = s.sessions.filter(
                  (v) => v.portalId !== portal.id,
                ),
                ids = new Set(sessions.map((v) => v.id));
              return {
                ...s,
                portals: s.portals.filter((p) => p.id !== portal.id),
                links: s.links.filter(
                  (l) => l.from !== portal.id && l.to !== portal.id,
                ),
                sessions,
                myPath: s.myPath.filter((id) => ids.has(id)),
              };
            })
              .then(async () => {
                await sync.clear(true);
                setSelected(null);
              })
              .catch(notify);
          },
        },
      ],
    );
  }
  if (deck) return <Gifts editing={true} close={closeDeck} />;
  if (!state)
    return (
      <View style={styles.content}>
        {error ? (
          <>
            <Text style={styles.h2}>Your saved map needs attention</Text>
            <Text accessibilityRole="alert" style={styles.error}>
              {error}
            </Text>
            <Button
              label="Try reading again"
              onPress={() => {
                void load();
              }}
            />
            <Text style={styles.small}>
              Existing data is left untouched. Older Rheo notes use a separate
              storage key.
            </Text>
          </>
        ) : (
          <>
            <ActivityIndicator color={palette.green} />
            <Text style={styles.body}>Opening your local map…</Text>
          </>
        )}
      </View>
    );
  const selectedPortal = state.portals.find((p) => p.id === selected);
  const visible = state.portals.filter(
    (p) =>
      (category === "All" || p.category === category) &&
      `${p.name} ${p.description} ${p.steward}`
        .toLowerCase()
        .includes(query.toLowerCase()),
  );
  const portalNumbers = new Map(state.portals.map((p, i) => [p.id, i + 1]));
  function portalCard(p: Portal) {
    return (
      <ActionCardItem key={p.id}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={"Inspect " + p.name}
        onPress={() => {
          setSelected(p.id);
        }}
      >
        <Card
          style={selected === p.id ? { borderColor: palette.green } : undefined}
        >
          <Text style={styles.eyebrow}>
            {portalNumbers.get(p.id)} / {p.category.toUpperCase()} ·{" "}
            {p.kind.toUpperCase()}
          </Text>
          <Text style={styles.h3}>{p.name}</Text>
          <Text style={styles.body}>{p.description}</Text>
          <Text style={styles.small}>
            {p.demo
              ? "Illustrative · not a real service"
              : p.received
                ? "Received claim · unverified"
                : "Locally recorded"}{" "}
            · {p.location ? "Located" : "No geographic position"} ·{" "}
            {p.shareable ? "Shareable" : "Private"}
          </Text>
        </Card>
      </Pressable>
      </ActionCardItem>
    );
  }
  const toHome = (next: typeof section = "menu") => {
    Keyboard.dismiss();
    setTab("home");
    setSection(next);
  };
  const returnRoute = () => {
    if (tab === "portals") {
      if (mapSearch) setMapSearch(false);
      else setTab("mycelium");
      return;
    }
    if (tab === "matrix") {
      if (planView !== "menu") return setPlanView("menu");
      return toHome("plan-menu");
    }
    if (tab === "exchange") {
      if (shareView === "nearby" || shareView === "files") return setShareView("menu");
      if (shareView === "backup") return setShareView("device");
      if (shareView !== "menu") return setShareView("files");
      return toHome("more");
    }
    if (tab !== "home") return toHome("more");
    switch (section) {
      case "projects": case "meet": return toHome("projects-menu");
      case "ready": return toHome("more");
      case "find": return toHome("find-menu");
      case "more": return toHome("plan-menu");
      case "about": return toHome("more");
      case "ideas": return toHome("about");
      default: return toHome();
    }
  };
  const home = tab === "home" && section === "menu";
  return (
    <View style={{ flex: 1 }}>
      <View
        style={{
          paddingHorizontal: 20,
          paddingVertical: 13,
          borderBottomWidth: 1,
          borderColor: palette.line,
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <Brand />
        <Text style={[styles.small, { flexShrink: 1, textAlign: "right" }]}>
          {radioLabel(sync.status)}
          {sync.lastReceived && "\nLast received " + sync.lastReceived.toLocaleString()}
        </Text>
      </View>
      <ScrollView
        ref={mainScroll}
        accessibilityElementsHidden={form !== null || !!selectedPortal}
        importantForAccessibility={form !== null || selectedPortal ? "no-hide-descendants" : "auto"}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.content}
      >
        <ActionLimit key={tab + ":" + section + ":" + planView + ":" + shareView + ":" + mapSearch} onBack={home ? undefined : returnRoute} onPage={() => mainScroll.current?.scrollTo({ y: 0, animated: false })}>
        {message ? (
          <View style={styles.notice}>
            <Text accessibilityLiveRegion="polite" style={styles.body}>
              {message}
            </Text>
          </View>
        ) : null}
        {tab === "home" && (
          <>
            {section === "menu" && (
              <>
                <Text accessibilityRole="header" style={styles.title}>Your neighbourhood</Text>
                <Text style={styles.body}>Do something useful with the people nearby.</Text>
                <Button label="Start a project" onPress={() => toHome("projects-menu")} />
                <Button label="Find local ideas" secondary onPress={() => toHome("find-menu")} />
                <Button label="My plan" secondary onPress={() => toHome("plan-menu")} />
              </>
            )}
            {section === "projects-menu" && (
              <>
                <Text accessibilityRole="header" style={styles.title}>Start a project</Text>
                <Button label="Pick a small project" onPress={() => toHome("projects")} />
                <Button label="Meet your neighbours" secondary onPress={() => toHome("meet")} />
              </>
            )}
            {section === "find-menu" && (
              <>
                <Text accessibilityRole="header" style={styles.title}>Find local ideas</Text>
                <Button label="Browse saved ideas and offers" onPress={() => toHome("find")} />
                <Button secondary label="Offer help or lend something" onPress={() => {
                  setEditing(null);
                  setForm("portal");
                }} />
              </>
            )}
            {section === "plan-menu" && (
              <>
                <Text accessibilityRole="header" style={styles.title}>My plan</Text>
                <Button label="Review my plans" onPress={() => { setPlanView("menu"); setTab("matrix"); }} />
                <Button label="More" secondary onPress={() => toHome("more")} />
              </>
            )}
            {section === "more" && (
              <>
                <Text accessibilityRole="header" style={styles.title}>More</Text>
                <Button label="Get ready together" onPress={() => toHome("ready")} />
                <Button label="Share and back up" secondary onPress={() => { setShareView("menu"); setTab("exchange"); }} />
                <Button label="Open my map" secondary onPress={() => setTab("mycelium")} />
                <Button label="About Rheo" secondary onPress={() => toHome("about")} />
              </>
            )}
            {section === "about" && (
              <>
                <Text accessibilityRole="header" style={styles.title}>About Rheo</Text>
                <Button label="Why Rheo?" onPress={() => toHome("ideas")} />
                <Button label="What I could offer" secondary onPress={() => setDeck("edit")} />
              </>
            )}
            {section === "projects" && (
              <NeighbourhoodProjects onSaved={() => {
                setMessage("Step saved in My plan. Nobody was notified.");
                setPlanView("private");
                setTab("matrix");
              }} />
            )}
            {section === "ideas" && (
              <Card>
                <Text accessibilityRole="header" style={styles.h3}>The ideas behind Rheo</Text>
                <Text style={styles.body}>
                  Trust grows when people do things together. You can use Rheo without sharing anything or agreeing with its ideas.
                </Text>
                <Text style={styles.h3}>Convivial resilience</Text>
                <Text style={styles.body}>
                  Enjoy life together now so we can count on each other when things get hard.
                </Text>
                <Text style={styles.h3}>Reciprocal Wellbeing</Text>
                <Text style={styles.body}>Helping each other can make life better for everyone, without keeping score.</Text>
                <Text style={styles.h3}>The pattern language</Text>
                <Text style={styles.body}>A collection of small things neighbours can try and adapt, like sharing a meal or starting a garden.</Text>
                <Text style={styles.h3}>Head, hand and heart</Text>
                <Text style={styles.body}>Think about what you know, what you can do and what you care about. This comes from Asset-Based Community Development.</Text>
              </Card>
            )}
            {(section === "meet" || section === "ready") && (
              <TrustHome
                mode={section}
                onPlanned={() => {
                  setMessage(
                    "Private plan saved on this phone. No one was notified.",
                  );
                  setPlanView("private");
                  setTab("matrix");
                }}
                onNearby={() => { setShareView("nearby"); setTab("exchange"); }}
                onSchedule={async (item) => {
                  await commit((s) => {
                    const p = newPortal(s, {
                      name: item.title,
                      description: item.invitation,
                      category: "Belonging",
                      kind: "Activity",
                      steward: "",
                      shareable: false,
                    });
                    const next = proposeSession(p, {
                      portalId: p.portals.at(-1)!.id,
                      title: item.title,
                      start: item.start,
                      end: item.end,
                      space: item.space,
                      description: item.invitation,
                    });
                    return togglePath(next, next.sessions.at(-1)!.id);
                  });
                  setMessage(
                    "Private invitation added to My plan; no booking or notification.",
                  );
                  setPlanView("activities");
                  setTab("matrix");
                }}
              />
            )}
            {section === "find" && (
              <Home
                state={state}
                position={position}
                onLocate={() => {
                  void locate();
                }}
                onSelect={(id) => {
                  Keyboard.dismiss();
                  setSelected(id);
                }}
                onNearby={() => { setShareView("nearby"); setTab("exchange"); }}
                onOffer={() => {
                  setEditing(null);
                  setForm("portal");
                }}
              />
            )}
          </>
        )}
        {tab === "mycelium" && (
          <>
            <Text style={styles.h2}>Your local map</Text>
            <View style={[styles.row, { marginBottom: 12 }]}>
              <Button
                secondary
                label="Add a resource"
                onPress={() => {
                  setEditing(null);
                  setForm("portal");
                }}
              />
              <Button
                secondary
                label="Connect resources"
                disabled={busy || state.portals.length < 2}
                onPress={() => setForm("connection")}
              />
            </View>
            <View style={[styles.row, { marginBottom: 12 }]}>
              <Choice
                label="Community network"
                selected={mode === "network"}
                onPress={() => setMode("network")}
              />
              <Choice
                label="Geographic map"
                selected={mode === "map"}
                onPress={() => setMode("map")}
              />
            </View>
            {mode === "network" ? (
              <Mycelium
                state={state}
                selected={selected}
                onSelect={setSelected}
              />
            ) : (
              <GeographicMap
                state={state}
                position={position}
                onSelect={setSelected}
                onLocate={() => {
                  void locate();
                }}
              />
            )}
            <Text style={styles.h2}>Resources on the map</Text>
            {visible.slice(0, 12).map(portalCard)}
            {visible.length > 12 && (
              <Button
                secondary
                label={`View all ${visible.length} resources`}
                onPress={() => setTab("portals")}
              />
            )}
          </>
        )}
        {tab === "portals" && (
          <>
            <Text style={styles.h2}>Local resources</Text>
            {mapSearch ? <>
              <Field label="Search resources" value={query} onChangeText={setQuery} />
              <Button label="Show results" onPress={() => setMapSearch(false)} />
            </> : <>
            <Button priority={10} label="Search resources" onPress={() => setMapSearch(true)} />
            <ScrollView horizontal>
              <View style={styles.row}>
                {["All", ...categories].map((c) => (
                  <Choice
                    key={c}
                    label={c}
                    selected={category === c}
                    onPress={() => setCategory(c)}
                  />
                ))}
              </View>
            </ScrollView>
            {visible.map(portalCard)}
            {!visible.length && (
              <Text style={styles.body}>No resources match this view.</Text>
            )}
            </>}
          </>
        )}
        {tab === "matrix" && (
          <>
            {planView === "menu" && <>
              <Text accessibilityRole="header" style={styles.title}>Review my plans</Text>
              <Button label="Private steps" onPress={() => setPlanView("private")} />
              <Button label="Activities" secondary onPress={() => setPlanView("activities")} />
            </>}
            {planView === "private" && <QuickPlans />}
            {planView === "activities" && <Matrix
              state={state}
              onToggle={(id) => {
                void commit((s) => togglePath(s, id)).catch(notify);
              }}
              onPropose={() => setForm("session")}
            />}
          </>
        )}
        {tab === "exchange" && (
          <>
            {shareView === "menu" && <>
              <Text style={styles.h2}>Share and back up</Text>
              <Button label="Share with nearby phones" onPress={() => setShareView("nearby")} />
              <Button secondary label="Files and device tools" onPress={() => setShareView("files")} />
            </>}
            {shareView === "nearby" && <SyncPanel sync={sync} onError={notify} />}
            {shareView === "files" && <>
              <Text style={styles.h2}>Files and device tools</Text>
              <Button label="Share or open a map file" onPress={() => setShareView("map-file")} />
              <Button secondary label="Receive a resource code" onPress={() => setShareView("token")} />
              <Button secondary label="Device tools" onPress={() => setShareView("device")} />
            </>}
            {shareView === "map-file" && <Card>
              <Text style={styles.h3}>Share or open a map file</Text>
              <Text style={styles.body}>
                {sharedMesh(state).portals.length} resources are marked
                shareable. Export excludes private resources, links to them,
                their activities, and your My Day.
              </Text>
              <Button
                disabled={busy}
                label="Share a map file"
                onPress={() => {
                  void shareMesh(state).catch(notify);
                }}
              />
              <Button
                disabled={busy}
                secondary
                label="Add resources from a map file"
                onPress={() => {
                  void importFile();
                }}
              />
              <Text style={styles.small}>
                Use Files, AirDrop or another channel you choose. Imports never
                silently overwrite conflicting records. Received information
                remains unverified. Nearby sharing runs while Rheo is open; your
                saved map stays available when the radios are paused.
              </Text>
            </Card>}
            {shareView === "token" && <Card>
              <Text style={styles.h3}>Receive a resource code</Text>
              <Field
                label="Paste a RHEO4 resource token"
                value={tokenInput}
                onChangeText={setTokenInput}
                multiline
                maxLength={850}
              />
              <Button
                secondary
                disabled={busy || !tokenInput.trim()}
                label="Import resource token"
                onPress={() => {
                  void receiveToken();
                }}
              />
              <Text style={styles.small}>
                A token carries a short resource description, not proof of
                identity, consent or trust. Existing conflicting records are not
                overwritten.
              </Text>
            </Card>}
            {shareView === "device" && <>
              <Text style={styles.h2}>Device tools</Text>
              <Button label="Back up or restore this map" onPress={() => setShareView("backup")} />
              <Button secondary label="Forget my current map position" onPress={() => {
                setPosition(null);
                setMessage("Current map position removed. Locations saved in resources are unchanged.");
              }} />
            </>}
            {shareView === "backup" && <Card>
              <Text style={styles.h3}>Private map backup</Text>
              <Text style={styles.body}>
                Map entries are saved in this app’s unencrypted
                storage. Your earlier Rheo decision history and invitation
                access are not read or changed.
              </Text>
              <Button
                secondary
                disabled={busy}
                label="Back up my private map"
                onPress={privateBackup}
              />
              <Button
                secondary
                disabled={busy}
                label="Restore my private backup"
                onPress={() => {
                  void restoreBackup();
                }}
              />
            </Card>}
          </>
        )}
        {tab === "mycelium" && !state.portals.length && (
          <Card>
            <Text style={styles.h3}>Begin where you are.</Text>
            <Text style={styles.body}>
              Add a real possibility you know, or explore a clearly fictional
              map and its suggested activities.
            </Text>
            <Button
              secondary
              label="Preview sample around me"
              onPress={sample}
            />
          </Card>
        )}
        {tab === "exchange" && shareView === "device" && (
          <View style={styles.row}>
            <Button
              secondary
              disabled={busy}
              label="Erase local mesh"
              onPress={() =>
                Alert.alert(
                  "Erase this local mesh?",
                  "This deletes the local map and scheduled activities. Private gifts, quick plans and trust reminders remain on this phone. Your earlier Rheo decisions and keychain are unaffected. Back up first if needed.",
                  [
                    { text: "Cancel", style: "cancel" },
                    {
                      text: "Erase mesh",
                      style: "destructive",
                      onPress: () => {
                        void commit(() => emptyMesh())
                          .then(async () => {
                            await sync.clear(true);
                            setSelected(null);
                          })
                          .catch(notify);
                      },
                    },
                  ],
                )
              }
            />
          </View>
        )}
        </ActionLimit>
      </ScrollView>
      <Modal
        visible={form !== null || Boolean(selectedPortal)}
        animationType="slide"
        onRequestClose={() => {
          if (!busy) {
            if (form) setForm(null);
            else setSelected(null);
          }
        }}
      >
        <SafeAreaView style={styles.screen}>
          <KeyboardAvoidingView
            style={{ flex: 1 }}
            behavior={Platform.OS === "ios" ? "padding" : undefined}
          >
            <ScrollView
              ref={detailScroll}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={styles.content}
            >
              <ActionLimit key={(form ?? "resource") + ":" + (selectedPortal?.id ?? "") + ":" + managePortal} onBack={() => {
                if (busy) return;
                if (form) setForm(null);
                else if (managePortal) setManagePortal(false);
                else setSelected(null);
              }} onPage={() => detailScroll.current?.scrollTo({ y: 0, animated: false })}>
              {message ? (
                <Text accessibilityLiveRegion="polite" style={styles.small}>
                  {message}
                </Text>
              ) : null}
              {form === null && (
                <>
                  {selectedPortal && (
                    <Card>
                      <Text style={styles.eyebrow}>
                        {selectedPortal.category} ·{" "}
                        {selectedPortal.demo ? "ILLUSTRATIVE" : "RESOURCE"}
                      </Text>
                      <Text style={styles.h2}>{selectedPortal.name}</Text>
                      <Text style={styles.body}>
                        {selectedPortal.description}
                      </Text>
                      <Text selectable style={styles.body}>
                        Host / contact:{" "}
                        {selectedPortal.steward || "Not supplied"}
                        {selectedPortal.location
                          ? `\n${selectedPortal.location.latitude}, ${selectedPortal.location.longitude}`
                          : "\nNo geographic position supplied."}
                      </Text>
                      {selectedPortal.received && (
                        <Text style={styles.small}>
                          Received information does not prove source, consent,
                          accuracy or availability.
                        </Text>
                      )}
                      {!managePortal && <>
                      {/^\+?[0-9][0-9 ()-]{6,20}$/.test(
                        selectedPortal.steward.trim(),
                      ) && (
                        <Button
                          label="Call host"
                          onPress={() => {
                            void Linking.openURL(
                              "tel:" +
                                selectedPortal.steward.replace(/[^+0-9]/g, ""),
                            ).catch(notify);
                          }}
                        />
                      )}
                      {/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
                        selectedPortal.steward.trim(),
                      ) && (
                        <Button
                          label="Email host"
                          onPress={() => {
                            void Linking.openURL(
                              "mailto:" +
                                encodeURIComponent(
                                  selectedPortal.steward.trim(),
                                ),
                            ).catch(notify);
                          }}
                        />
                      )}
                      {selectedPortal.location && (
                        <Button
                          secondary
                          label="View location on map"
                          onPress={() => {
                            setTab("mycelium");
                            setMode("map");
                            setSelected(null);
                          }}
                        />
                      )}
                      <Text style={styles.body}>
                        Availability and safe access are not confirmed. Contact
                        the host before relying on this resource.
                      </Text>
                      <Text style={styles.h3}>Connected resources</Text>
                      {portalConnections(state, selectedPortal.id).map((l) => (
                        <Button
                          key={l.id}
                          secondary
                          label={`${state.portals.find((p) => p.id === (l.from === selectedPortal.id ? l.to : l.from))?.name || "Related resource"} · ${l.relation}`}
                          onPress={() =>
                            setSelected(
                              l.from === selectedPortal.id ? l.to : l.from,
                            )
                          }
                        />
                      ))}
                      {!portalConnections(state, selectedPortal.id).length && (
                        <Text style={styles.body}>
                          No connections recorded yet.
                        </Text>
                      )}
                      <Button secondary label="Manage or share this resource" priority={10} onPress={() => setManagePortal(true)} />
                      </>}
                      {managePortal && (
                        <>
                          <Button
                            secondary
                            disabled={busy}
                            label={
                              selectedPortal.shareable
                                ? "Make this resource private"
                                : "Allow sharing this resource and its location"
                            }
                            onPress={() => {
                              const next = !selectedPortal.shareable;
                              const save = () => {
                                void commit((s) => ({
                                  ...s,
                                  portals: s.portals.map((p) =>
                                    p.id === selectedPortal.id
                                      ? { ...p, shareable: next }
                                      : p,
                                  ),
                                })).catch(notify);
                              };
                              if (next)
                                Alert.alert(
                                  "Allow this resource to be shared?",
                                  "The shared record includes any coordinates and steward label. Only share details you have permission to distribute.",
                                  [
                                    { text: "Cancel", style: "cancel" },
                                    { text: "Allow sharing", onPress: save },
                                  ],
                                );
                              else save();
                            }}
                          />
                          <Button
                            secondary
                            disabled={busy || !selectedPortal.shareable}
                            label="Share a resource code"
                            onPress={() => {
                              void shareToken(selectedPortal);
                            }}
                          />
                          <Text style={styles.small}>
                            This manual fallback omits GPS and the steward
                            label. Find nearby sharing under My plan → More → Share and back up.
                          </Text>
                          {!selectedPortal.demo && (
                            <Button
                              secondary
                              disabled={busy}
                              label="Edit resource / map position"
                              onPress={() => {
                                setEditing(selectedPortal);
                                setForm("portal");
                              }}
                            />
                          )}
                          <Button
                            secondary
                            disabled={busy}
                            label="Remove resource"
                            onPress={() => removePortal(selectedPortal)}
                          />
                        </>
                      )}
                    </Card>
                  )}
                </>
              )}
              {form === "portal" && (
                <PortalForm
                  initial={editing}
                  busy={busy}
                  onLocate={locate}
                  onSave={async (input) => {
                    let id = editing?.id;
                    await commit((s) => {
                      if (editing) return editPortal(s, editing.id, input);
                      const next = newPortal(s, input);
                      id = next.portals.at(-1)?.id;
                      return next;
                    });
                    setForm(null);
                    setEditing(null);
                    if (id) setSelected(id);
                    setMessage("Saved privately. Choose Manage or share if you want to share it.");
                  }}
                />
              )}
              {form === "connection" && (
                <ConnectionForm
                  state={state}
                  busy={busy}
                  onSave={async (from, to, relation) => {
                    await commit((s) => connect(s, from, to, relation));
                    setForm(null);
                    setMessage("Connection recorded.");
                  }}
                />
              )}
              {form === "session" && (
                <SessionForm
                  state={state}
                  busy={busy}
                  onSave={async (input) => {
                    await commit((s) => proposeSession(s, input));
                    setForm(null);
                    setMessage("Activity added to the local matrix.");
                  }}
                />
              )}
              </ActionLimit>
            </ScrollView>
          </KeyboardAvoidingView>
        </SafeAreaView>
      </Modal>
    </View>
  );
}
