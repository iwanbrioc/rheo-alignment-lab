import { addPlan } from "./QuickPlans";
import React, { useEffect, useState } from "react";
import { Text, View } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Button, Card, Choice, Field, styles } from "./ui";

const patterns = [
  [
    "open-threshold",
    "The Open Threshold",
    "Neighbours rarely meet",
    "Offer a low-pressure greeting or invitation in a comfortable shared place. Let the other person choose whether to respond.",
    "A public or mutually agreed place",
    "No doorstep pressure; no obligation to enter a home.",
  ],
  [
    "common-table",
    "The Common Table",
    "People eat separately",
    "Invite willing neighbours to share food or tea. Notice who is missing and ask what would make joining easier.",
    "An accessible shared table",
    "Respect dietary needs, allergies, costs and consent.",
  ],
  [
    "listening-bench",
    "The Listening Bench",
    "Neighbours have few opportunities to be heard",
    "With permission, take turns listening without giving unsolicited advice. Silence and leaving are welcome.",
    "A bench or accessible quiet place",
    "No private disclosure, counselling claim or obligation.",
  ],
  [
    "walking-together",
    "Walking Together",
    "Public spaces feel unfamiliar",
    "Choose a safe accessible route together and notice something you each appreciate. Adapt the route to everyone’s needs.",
    "A familiar public route",
    "Offer seated or indoor alternatives; do not publish routes or home addresses.",
  ],
  [
    "library-things",
    "The Library of Things",
    "Useful resources remain unused",
    "Ask what people would freely lend, on what terms, and what maintenance is needed. Agree expectations before borrowing.",
    "A permissioned shared space",
    "No public household inventory or pressure to lend.",
  ],
  [
    "gift-hour",
    "The Gift of an Hour",
    "Skills and time are unevenly visible",
    "Offer a bounded amount of time for a mutually agreed activity. Make declining and stopping easy.",
    "A mutually agreed setting",
    "No reciprocity debt, unsafe tasks or hidden labour expectations.",
  ],
  [
    "living-street",
    "The Living Street",
    "Shared outdoor spaces lack occasions for encounter",
    "With permission, invite a small creative or playful activity in an accessible public space. Leave it well.",
    "A permitted communal space",
    "Keep routes open and respect neighbours, noise, access and local rules.",
  ],
  [
    "circle-care",
    "The Circle of Care",
    "People may need support during disruption",
    "Agree voluntary check-ins and a paper fallback with willing neighbours. Review permission and limits regularly.",
    "A private agreed conversation",
    "No public vulnerability list, medical triage or emergency guarantee.",
  ],
  [
    "common-hearth",
    "The Common Hearth",
    "A neighbourhood lacks an agreed meeting point",
    "Explore a safe accessible gathering place with permission from its steward. Agree an alternative if unavailable.",
    "A permissioned meeting place",
    "Check actual access and official advice; never enter hazardous areas.",
  ],
  [
    "bridge",
    "The Bridge",
    "Existing circles may exclude newcomers",
    "Invite a shared activity across different groups through willing connectors. Ask whose access needs are overlooked.",
    "A neutral accessible space",
    "No forced mixing, identity disclosure or ideological requirement.",
  ],
  [
    "art-repair",
    "The Art of Repair",
    "Misunderstandings or broken objects strain relationships",
    "Offer a consensual practical repair activity, or a facilitated conversation if all parties freely choose it.",
    "A safe mutually agreed space",
    "No pressure to reconcile; abuse and immediate danger require appropriate support.",
  ],
] as const;
export type TrustInvitation = {
  title: string;
  invitation: string;
  space: string;
  start: string;
  end: string;
};
const KEY = "@rheo/neighbourhood-trust/v1";
const tasks = [
  ["meeting", "Agree a safe, accessible meeting place and paper alternative."],
  [
    "checkins",
    "Agree voluntary check-ins; include neighbours without smartphones.",
  ],
  ["resources", "Check freely offered practical resources and their limits."],
  ["essentials", "Prepare household essentials according to official advice."],
  [
    "rehearsal",
    "Rehearse an offline opening and fictional exchange without disrupting emergency access.",
  ],
  ["review", "Review consent, access and responsibilities together."],
] as const;
type LocalChoice = { pattern: string; checks: string[] };
const actions = [
  "Say hello to a neighbour",
  "Share a meal",
  "Listen to a neighbour",
  "Take a walk together",
  "Lend or borrow something",
  "Offer an hour",
  "Meet outside",
  "Arrange a check-in",
  "Choose a meeting place",
  "Include someone new",
  "Repair something together",
];
export function TrustHome({
  mode,
  onPlanned,
  onSchedule,
  onNearby,
}: {
  mode: "meet" | "ready";
  onPlanned: () => void;
  onSchedule: (item: TrustInvitation) => Promise<void>;
  onNearby: () => void;
}) {
  const [choice, setChoice] = useState<LocalChoice>({
    pattern: "",
    checks: [],
  });
  const [loaded, setLoaded] = useState(false),
    [saving, setSaving] = useState(false),
    [status, setStatus] = useState("");
  const [start, setStart] = useState("10:00"),
    [end, setEnd] = useState("10:30"),
    [space, setSpace] = useState("");
  useEffect(() => {
    let alive = true;
    void (async () => {
      try {
        const raw = await AsyncStorage.getItem(KEY);
        if (!alive) return;
        if (raw) {
          const v = JSON.parse(raw);
          setChoice({
            pattern: patterns.some((p) => p[0] === v.pattern) ? v.pattern : "",
            checks: Array.isArray(v.checks)
              ? tasks.filter((t) => v.checks.includes(t[0])).map((t) => t[0])
              : [],
          });
        }
        setLoaded(true);
      } catch {
        if (alive)
          setStatus(
            "Private reminders could not be read; existing data has not been changed.",
          );

      }
    })();
    return () => {
      alive = false;
    };
  }, []);
  async function save(next: LocalChoice) {
    if (saving || !loaded) return;
    setSaving(true);
    try {
      await AsyncStorage.setItem(KEY, JSON.stringify(next));
      setChoice(next);
      setStatus("Saved privately on this phone.");
    } catch {
      setStatus("Could not save this private choice.");
    } finally {
      setSaving(false);
    }
  }
  const selected = patterns.find((p) => p[0] === choice.pattern);
  const [timed, setTimed] = useState(false);
  const action =
    actions[patterns.findIndex((p) => p[0] === choice.pattern)] ||
    selected?.[1] ||
    "";
  async function plan(when: string) {
    setSaving(true);
    try {
      await addPlan(action, when);
      onPlanned();
    } catch {
      setStatus("Couldn’t save your plan. Try again.");
    } finally {
      setSaving(false);
    }
  }
  return (
    <>
      {mode === "meet" ? (
        <Card>
          <Text style={styles.h3}>Meet your neighbours</Text>
          <Text style={styles.body}>
            Pick one idea to try in your own time. You can start without
            connecting to another phone.
          </Text>
          <View style={styles.row}>
            {patterns.map((p, i) => (
              <Choice
                key={p[0]}
                label={actions[i] ?? p[1]}
                selected={choice.pattern === p[0]}
                onPress={() => {
                  if (!loaded || saving) return;
                  setTimed(false);
                  setSpace(p[4]);
                  void save({ ...choice, pattern: p[0] });
                }}
              />
            ))}
          </View>
          {selected && (
            <>
              <Text style={styles.h3}>{selected[1]}</Text>
              <Text style={styles.body}>{selected[3]}</Text>
              <Text style={styles.small}>{selected[5]}</Text>
              <Text style={styles.small}>
                This idea is saved privately. Try it whenever you like, or make
                a plan in My Day.
              </Text>
              <View style={styles.row}>
                {["Now", "Later today", "Tomorrow"].map((when) => (
                  <Button
                    key={when}
                    label={when}
                    disabled={saving || !loaded}
                    onPress={() => void plan(when)}
                  />
                ))}
              </View>
              <Button
                secondary
                label={timed ? "Hide times" : "Choose a time"}
                onPress={() => setTimed(!timed)}
              />
              {timed && (
                <>
                  <Field
                    label="Space (private; avoid addresses)"
                    value={space}
                    onChangeText={setSpace}
                    placeholder={selected[4]}
                    maxLength={70}
                  />
                  <Field
                    label="Start (HH:00 or HH:30)"
                    value={start}
                    onChangeText={setStart}
                    maxLength={5}
                  />
                  <Field
                    label="End (HH:00 or HH:30)"
                    value={end}
                    onChangeText={setEnd}
                    maxLength={5}
                  />
                  <Button
                    label="Add to My Day"
                    disabled={saving || !loaded}
                    onPress={() => {
                      setSaving(true);
                      void onSchedule({
                        title: selected[1],
                        invitation: selected[3],
                        space: space.trim() || selected[4],
                        start,
                        end,
                      })
                        .then(() =>
                          setStatus(
                            "Added to My Day. No one has been notified.",
                          ),
                        )
                        .catch((e) =>
                          setStatus(e instanceof Error ? e.message : String(e)),
                        )
                        .finally(() => setSaving(false));
                    }}
                  />
                </>
              )}
              <Button
                secondary
                label="Clear my choice"
                disabled={saving || !loaded}
                onPress={() => {
                  void save({ ...choice, pattern: "" });
                }}
              />
            </>
          )}
        </Card>
      ) : (
        <Card>
          <Text style={styles.h3}>Get ready together</Text>
          <Text style={styles.body}>
            Private reminders only, not a shared readiness score. Include people
            without devices and keep official information and paper
            alternatives.
          </Text>
          {tasks.map((t) => (
            <Choice
              key={t[0]}
              label={t[1]}
              selected={choice.checks.includes(t[0])}
              onPress={() => {
                void save({
                  ...choice,
                  checks: choice.checks.includes(t[0])
                    ? choice.checks.filter((k) => k !== t[0])
                    : [...choice.checks, t[0]],
                });
              }}
            />
          ))}
          <Button
            secondary
            label="Clear reminders"
            disabled={saving || !loaded}
            onPress={() => {
              void save({ ...choice, checks: [] });
            }}
          />
          <Button label="Connect with nearby phones" onPress={onNearby} />
          <Text style={styles.small}>
            Nearby exchange is experimental; never wait for a message in an
            emergency. Contact emergency services in immediate danger.
          </Text>
        </Card>
      )}
      <Text accessibilityLiveRegion="polite" style={styles.small}>
        {status}
      </Text>
      <Text style={styles.small}>
        No public vulnerability register, trust ranking, compulsory giving, or
        forced reconciliation. Private choices remain on this phone and are not
        part of mesh exports. They are not encrypted. Choose safe settings and
        respect boundaries.
      </Text>
    </>
  );
}
