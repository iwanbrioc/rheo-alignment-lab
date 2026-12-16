# Trust and convivial resilience — implementation and mobile release gates

Trust is the social condition Rheo seeks to cultivate, not a score. Build relationships through voluntary encounters in everyday life; mobilise consensual mutual aid during disruption. Do not assume that disruption necessarily produces violence. Strengthen bonding, bridging and linking relationships. Context Oriented Arts changes the context of encounter, not the worldview of participants.

## Current branch
- Default Neighbourhood trust workspace, eleven illustrative neighbourhood patterns, private fixed-choice reminder, existing matrix and Be Ready integration. No names or location collected by reminder; no export. No mandatory giving, reconciliation, disclosure or participation. Existing portal graph is fictional and does not infer trust.
- Public website makes trust foundational; automatic mesh is not shipped.
- No change to frozen alignment research or existing portal exchange protocol. The signed replicated Commons is a separate integration dependency: signatures are origin integrity, not interpersonal trust; merge not replace, bounded records, explicit withdrawals, local blocking, expiry and no private data in public packets.

## Mobile route
Use Capacitor 8 as a candidate native shell for the existing offline app. The staged bundle is local, not a remote website wrapper; app ID org.rheocracy.rheo is provisional until the publisher confirms availability. From a clean checkout with Node 22+, compatible Xcode and Android Studio/SDK:
```sh
npm install
npm test
npm run check
npm run native:stage
npx cap add ios
npx cap add android
npx cap sync
npx cap open ios
npx cap open android
```
For subsequent builds use native:stage and cap sync, not cap add. Commit reviewed lockfile and generated platform projects, configure icons, signing, version/build numbers, native storage and privacy manifests. Keep actual signing keys out of Git. No binaries or device tests are claimed by this scaffold.

## Store beta gates
1. Confirm publisher, bundle/package ID and developer enrolments; create store records and support/privacy URL.
2. Validate cold offline launch, state persistence, backup/restore, deletion, accessibility and navigation on real iOS/Android; native shell must add genuine user value, not just repackage a website. Fix browser-only clipboard, downloads, printing and mail links as needed; assess secure native storage and device backup. No emergency claim.
3. Before enabling community sharing, implement user-generated content safeguards: terms, filtering, local hide/block, report and timely human response, appropriate contact route. Review the signed Commons independently. Do not promise deletion of copies held by peers. Test abuse, replay, stale records and opt-out.
4. Generate signed iOS archive and Android App Bundle, confirm current SDK/target API requirements, privacy disclosures, export compliance and store reviewer access. Use TestFlight and Play testing tracks first. Publish only after fixes and review. Confirm Play account-specific testing requirements.
5. Native BLE is a separate feature track. Evaluate CoreBluetooth and Android BLE, permission model, battery, foreground session and store-and-forward delivery with real devices. No promise of emergency delivery; retain paper, in-person and manual routes.

Official references: https://capacitorjs.com/docs/getting-started ; https://developer.apple.com/app-store/review/guidelines/ ; https://support.google.com/googleplay/android-developer/ ; see NEIGHBOURHOOD_RESILIENCE.md for field gates.

## Evaluation without individual ranking
In voluntary, consented pilots, investigate familiarity, confidence asking for help, belonging, cross-group connections, usable mutual aid, inclusion and burdens. Collect minimum necessary research data separately; no public scoring, engagement targets or inferred trust. These are hypotheses, not validated outcomes.
