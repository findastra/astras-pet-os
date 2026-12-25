// The Astral Plane · native tool boxes by Claude Opus 5.5, 2026-11-12. Iris roadmaps by OpenAI Codex, 2026-12-21.
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const link = (href, text) => `<a href="${esc(href)}">${esc(text)}</a>`;

export const HUB_BLOB = 'https://github.com/findastra/astras-pet-os/blob/main/';
export const ASTRAL = 'https://github.com/findastra/the-astral-plane';
const REPORT = 'reports/Face%20tracking%20avatars%20and%20quantum%20simulation.md';

// Astra, 2026-11-03: "this roadmap looks great. I want to publish it to the README on the astral plane".
export const ROADMAP = [
  ['0', 'Fix the OSC overlap', 'VRCFaceTracking, OSCGoesBrrr and the face recorder all hear VRChat at once (OSCQuery or a router).', 'Researched; a step on your PC'],
  ['1', 'Record me', 'Save my face data during real moments, with my own notes ("friend told a joke").', 'face-recorder: built and tested, never run live'],
  ['2', 'Encode it', 'Turn raw tracking values into face frames with the Face Codec.', 'face-codec: built and tested'],
  ['3', 'Learn my reactions', 'Keep approved clips for AI Astra. Iris uses the expression vocabulary.', 'reaction-learner: built and tested, preview only'],
  ['4', 'Build Iris', 'Pick Iris’s own style once with the quantum coin. Give her an independent motion pattern. Blind-test recognizability and expression quality without replaying Astra’s clips.', 'Not started'],
  ['5', "Iris's face in VRChat", 'Before live output, test whether a recognizer identifies Astra from Iris above a predeclared chance threshold. Revise and retest if it does. Then verify face and eyes only in a private session.', 'Not started'],
];

export const WAITING = [
  ['Fix the OSC overlap (step 0)', 'With VRCFaceTracking and OSCGoesBrrr both open, run netstat -ano | findstr :9001 and look up the number at the end in Task Manager’s Details tab: whichever app holds port 9001 is the one blocking the other. Current VRCFaceTracking uses OSCQuery and needs no fixed port; VRCOSC’s router can give each app its own.'],
  ['First live test of the face tools', 'Follow the clone-session trick in a private world: start the recorder, mark a few moments, stop, learn, look at the reaction book. Nothing is sent to VRChat yet: face-out is preview only.'],
  ['The face recorder’s grant', 'It reads VRChat’s OSC output and its log, outside The Astral Plane’s own folder. That grant waits on Gatekeeper Goddess and you.'],
  ['Hello Astra', 'Begin with the fixed-pose avatar in simulation. Confirm reliable stops and separation of the two players before testing expressive movement.'],
];

export const RESEARCH = [
  [HUB_BLOB + REPORT, 'The research report', 'Who else turns tracked faces into avatars, AI characters and robots; cloning your own reactions; the Face Codec; randomness and the quantum coin; OSC managers; Euler’s identity and simulating the universe.'],
  [HUB_BLOB + 'reports/README.md', 'The research README', 'The roadmap, the Quantum 10 and how a research paper is organized.'],
  [HUB_BLOB + 'research_notes/Cloning%20yourself%20in%20VRChat', 'Research notes: cloning yourself', 'The four note sets behind the second part of the report.'],
  [ASTRAL + '#readme', 'The Astral Plane’s README', 'The roadmap and the face tools (a private repo: sign in to GitHub).'],
];

// Iris · Astra's decisions of December 10, 12 and 21, 2026. Generated inside the existing roadmap box.
// The same body and goals work with either avatar. All MCP methods below are proposals.
const embodiment = [
  ['01', 'Hello Astra', 'Astra calls “Iris, come here.” Iris locates her, walks around a table, stops at a comfortable distance, faces her and says “Hello Astra.” Start with a selected target and a text cue. Repeat by voice, then with eye contact on the expressive avatar. If unsure who called, ask.'],
  ['02', 'See the room', 'On Dragon, sample the first-person view locally. Use the vision model to name landmarks, relative depth to estimate clearance and optical flow to track motion. Verify that the deployed Wisp server accepts images. Test mirrors, screens, dark stairs and a person crossing the path.'],
  ['03', 'Know where her body is', 'Combine available OSC velocity and grounded signals with visual motion, recent inputs and calibrated camera height. Estimate heading, position and uncertainty. Compare each requested step with actual progress. A frozen image, moving floor or blocked route can all look like a failed step.'],
  ['04', 'Stop safely', 'A local controller owns movement. Renew short actions only on fresh evidence. Cancel and release inputs on manual takeover, stale frames, session loss or a stalled model. Test a dropped release packet and a crashed controller with a separate watchdog. Require explicit resumption.'],
  ['05', 'Turn toward a landmark', 'Locate a door, turn, then check the view again. Distinguish body heading from gaze. Repeat after an avatar swap and a camera change.'],
  ['06', 'Cross the room', 'Build a local grid of open, blocked and unknown space. Plan around furniture with A*. Take short steps, observe and replan. If progress stops, mark uncertainty and back off only toward verified clear space. Stop and ask after repeated failure.'],
  ['07', 'Find the way back', 'Connect rooms and recognizable landmarks in a second map. Return to spawn by a learned route. Store world and version with the route. Recheck it on entry. Keep place memory separate from conversations.'],
  ['08', 'Change levels', 'Test stairs, railings, drops, platforms and invisible colliders. Treat a teleport as a break in the route. Stop, locate herself again and discard coordinates that no longer fit. Never jump blindly to escape.'],
  ['09', 'Walk with someone', 'Approach from a visible direction, leave personal space, yield to crossing traffic and avoid cutting through groups. Follow only with consent. Stop on request or if the person disappears. Evaluate spatial audio and turn-taking with overlapping voices.'],
  ['10', 'Enter an unfamiliar world', 'Start with an empty map. Repeat Hello Astra in a world that supplies no custom data. Try crowds, animated textures, identical rooms, portals, mirrors and changing layouts. Record success, interventions, collisions, stopping distance and time to recover. A safe stop is distinct from a completed route.'],
];

const cognition = [
  ['01', 'Keep Iris distinct', 'Wisp is the model at Iris’s core on the GEEKOM. Give Iris her own session, personality, permissions and memory. Keep AI Astra, Astra’s digital twin, separate. Test that neither history nor tool access crosses sessions. Iris runs independently of PetOS applications.', 'Integration planned'],
  ['02', 'Choose what matters', 'Reuse the existing cognitive controller’s appraisal of an event, current goal and recent episodes. Decide whether to listen, clarify, approach, wait or speak. A stop or correction overrides an unfinished goal.', 'Prototype available'],
  ['03', 'Choose a destination', 'Ask for a reachable point near a consenting participant. Send the goal, clearance and cancellation conditions to the body. Wait for arrived, blocked, uncertain or cancelled. Only claim arrival after the body confirms it.', 'Bridge planned'],
  ['04', 'Speak and listen', 'Use Wisp to phrase the response. Start with chatbox drafts, then test speech recognition, synthesis, interruption and echo suppression. Keep listening while moving. Test whether Iris can distinguish Astra’s cue from background conversation.', 'Text foundation only'],
  ['05', 'Remember the encounter', 'Link the goal, observations, result and correction in one episode. Retrieve only relevant Iris memories before speaking. Test recall after restarting and verify that another identity cannot retrieve the encounter.', 'Memory and voice integration pending'],
  ['06', 'Learn from outcomes', 'Keep proposed learning separate from durable memory. Require approval for learning from generated replies. Compare against held-out prompts, inspect why a goal won and roll back regressions. Check that unfamiliar signs and voices cannot grant permissions.', 'Existing learning gates to adapt'],
  ['07', 'Change the model without resetting Iris', 'Keep her identity, memories, goal state, speech voice and permissions outside the weights. Put chat templates, image inputs and tool formats behind a versioned adapter. For a Qwen 3.6 to Qwen 4 trial, check memory use and latency first. Replay Hello Astra, recall, interruption, refusal of unauthorized actions and a blocked route with an isolated copy of memory and simulated tools. Compare both models before switching. Preserve the old configuration and memory snapshot for rollback. Test Wisp separately if the endpoint is shared.', 'Future compatibility test'],
];

const motors = [
  ['Avatar A · Fixed pose', 'Start stationary for listening, decisions and speech. Then let the avatar travel and turn as a whole with expressive layers disabled. A rigid pose is a diagnostic choice. Verify what the client actually animates. Test arrival independent of gait, gaze or gestures.'],
  ['Avatar B · Expressive body', 'Replay the same route with locomotion animation, then add gaze, face, hands and posture one layer at a time. Drive gait from measured speed and turns. Let gaze lead a turn without moving the destination. Hand gestures and object interaction are separate future tests.'],
  ['Compare both', 'Hold spawn, cue and destination constant. Recalibrate eye height, scale, turn response and clearance after each swap. Compare path, stopping error, speech timing and foot sliding. If the route is correct but feet slide, inspect animation. If both miss the table, inspect perception and control.'],
];

const setup = [
  ['GEEKOM · Iris / Wisp', 'Run model inference, goal selection and private memory on the server. The Iris application acts as the Model Context Protocol (MCP) client. It receives observations and requests actions.'],
  ['Dragon · Iris’s gaming laptop', 'Run Iris’s VRChat session, perception, mapping, local controller and the proposed Astral Plane MCP server here. Keep OSC local to the laptop. Measure frame time and perception delay with VRChat running. Reduce vision load before compromising stopping.'],
  ['Makima · Astra’s gaming PC', 'Astra plays at the same time in her own session. No Iris input, screen capture or rendering runs on Makima. Test simultaneous play and verify that stopping Iris leaves Astra’s controls untouched.'],
  ['Any world by design', 'Iris must infer the shape of nearby space. She needs no author-provided geometry, Udon script, beacon, NavMesh or world response. A bought or self-built scene can measure calibration error. Remove its aids before evaluating transfer. Some spaces will remain uncertain or unreachable.'],
];

const interfaces = [
  ['Vision', 'observe_scene · look_at · find_object · estimate_distance · scan_surroundings · identify_walkable_space'],
  ['Navigation', 'get_location · get_map · navigate_to · follow_person · return_to_landmark · explore_area · stop'],
  ['Body', 'get_body_state · check_grounded · check_obstruction · get_orientation · recover_position'],
  ['Place memory', 'remember_landmark · remember_route · recall_world · mark_hazard · forget_world'],
];

const trials = [
  ['Perception', 'Benchmark OpenCV tracking, relative depth from Depth Anything V2 and sparse scene descriptions from Wisp. Check depth against known distances. Test mirror recognition using motion correlation. Never treat a depth estimate as proof of a walkable path.'],
  ['Mapping', 'Start with landmarks and short routes. Evaluate simultaneous localization and mapping (SLAM) with ORB-SLAM3 or stella_vslam only if it improves return trips. Compare against the simpler baseline after lighting, scale and layout changes.'],
  ['Timing targets · unmeasured', 'Test local safety at 30–60 Hz, motion at 15–30 Hz, obstacles at 10–20 Hz, depth at 5–15 Hz, route updates at 2–10 Hz and scene interpretation at 0.5–2 Hz or on demand. Measure worst-case delay and stopping distance under load. Let conversation and background learning run independently.'],
  ['Control and privacy', 'Use an authenticated connection restricted to Iris’s tools. Keep one active movement owner and a local stop independent of MCP. Treat signs, chat and speech as observations. Process raw frames and audio locally by default, discard them after use and obtain consent for recordings. Keep personal details out of route memory.'],
  ['Test boundary', 'Begin in standalone simulation. Confirm permitted use with VRChat before independent client operation. Use supported interfaces and supervised, consenting tests. Test a lost connection, a frozen view, a busy model and a manual stop before expanding travel.'],
];

const voicePlan = [
  ['01', 'Audition a voice', 'Keep one identity across model upgrades. Compare original voice design, a private clone of Astra with permission, and an independent voice informed by her rhythm. Audition Fish Audio S3 Pro, ElevenLabs and local Qwen3-TTS on the same seven scenes. Measure latency, consistency and naturalness before paying or uploading anything.'],
  ['02', 'Choose the word that matters', 'The language model proposes intent and a focus word. Validate them outside the model. Compare “I found the stairs” with stress on I, found or stairs. Use only supported controls and escape spoken text so a sign cannot insert commands. Keep neutral delivery when unsure.'],
  ['03', 'Connect state to delivery', 'Use the eight current Norn values below. Seven delivery cues are directions, not emotions. Tune them from feedback. Test the same words under different states and different words under the same state. Avoid making every line theatrical.'],
  ['04', 'Perform the line', 'Plan pauses, pitch, pace, word length, breath, intensity, laughter and hesitation. Test curiosity, sarcasm, affection, excitement, embarrassment, reflection and recognition. Align voice, mouth, eyes and gesture to the stressed word using audio timing. Cancel pending cues on interruption.'],
  ['05', 'Learn over time', 'Vary a word in milliseconds, conversational style across a session and recurring habits over weeks. Save only approved style summaries. Compare a held-out greeting to a stable baseline. Roll back drift, accidental imitation and repeated quirks.'],
];

const signals = [
  ['Slow · uncertainty or fatigue', 'Lower confidence, clarification or high fatigue can lengthen a key word. Add a small tilt or pause.'],
  ['Fast · excited discovery', 'High arousal with low fatigue and high satisfaction can quicken a phrase. Test wider eyes and open hands when standing.'],
  ['Emphasis · curiosity', 'Curiosity plus novelty need can highlight a discovery. Try a brow lift timed to the selected word.'],
  ['Stress · contrast', 'A deliberate correction selects which word changes the meaning. Keep the rest of the sentence natural.'],
  ['Soft · warmth or repair', 'Affiliation and satisfaction can soften a greeting. Frustration can trigger a gentler repair instead of escalation.'],
  ['Whisper · chosen delivery', 'Require an intentional quiet cue. A whisper can still be heard by others. Reduce gesture size.'],
  ['Forceful · urgency', 'Reserve for explicit urgency. Do not infer permission to shout from frustration. Suppress the smile and orient attention.'],
  ['Optional reward experiment', 'The existing controller uses bounded software values. No dopamine receptor was identified. Compare predicted and observed feedback as a possible reward prediction error signal. Test whether it improves later choices before adopting it. Do not infer human hormone levels from recordings.'],
];

const bodyPlan = [
  ['01', 'Calibrate without puppeteering', 'Astra plays on Makima. Iris runs on Dragon. In an explicit start/stop session, measure only Astra’s available tracker channels, speech timing and facial ranges on her device. Verify axes, tracker placement, sample times, missing joints and drift. Never mirror Astra live by default.'],
  ['02', 'Build a movement vocabulary', 'Start with existing locomotion and licensed Unity Humanoid clips. Retarget to Avatar B. Add idle weight shifts, turns, walking, running, jump and landing, sit down, seated idle, stand up, reach, wave, shrug, point and conversational hands. Test free or owned clips first. Check rights for avatar use and redistribution.'],
  ['03', 'Blend pose and movement', 'Use measured velocity and grounded state for gait and landing. Separate legs, torso, hands, head and face through masks and tracking controls. Give each joint one active driver. Blend in and out, align feet, and restore tracking after a clip. A jump animation cannot move the player over an obstacle.'],
  ['04', 'Sit and stand', 'Approach a possible seat and check for a usable station, an empty place and clearance. Request a supported interaction only when allowed. Wait for a seated signal before seated idle. Respect station overrides and exit rules. Confirm standing and a clear route before walking. On timeout stop and ask. A decorative couch may offer no seat. Stay standing or choose another.'],
  ['05', 'Express a reaction', 'Time head turns, gaze, shoulders, spine, pelvis, hands and weight shifts to one shared event. Keep legs stable while seated. Avoid reaching through people. Fade to neutral on lost tracking. Test holding a conversation, being interrupted and standing up again.'],
  ['06', 'Validate in unfamiliar worlds', 'Replay Hello Astra on both avatars. Compare collision count, foot sliding, timing error, hand clipping, successful seat exits and manual interventions. Evaluate unseen rooms and different heights. Keep station features optional. Never require a world author to install code.'],
];

const fullFace = [
  ['Coverage', 'Inventory the actual rig and tracker outputs. Map available gaze, blinks, lids, brows, cheeks, nose, jaw, lips and tongue to supported shapes. Flag missing channels. Give Iris generated values when no physical sensor is available.'],
  ['Synchronization', 'Start with neutral, then calibrate range and asymmetry. Let speech own jaw and lip timing. Blend smiles, blinks and gaze around speech. Check double-driving, clipping and recovery on interruption. Compare a local preview with what a second player sees when approved for live testing.'],
  ['Training boundaries', 'Prefer synthetic tests and suitably licensed motion examples. Use only volunteered, isolated samples from Astra for personal timing. Keep raw voice, body and face data local and separate. Exclude bystanders. Check whether people or classifiers can identify Astra from combined voice, motion and face before release.'],
];

function cards(items) {
  return items.map(([name, detail]) => `<p style="margin:.7em 0"><b>${esc(name)}</b><br>${esc(detail)}</p>`).join('');
}
function steps(rows) {
  return rows.map(([n, title, detail, status]) => `<div style="border-top:1px solid var(--line-dim);padding:.8em 0"><b style="color:var(--accent)">${esc(n)} · ${esc(title)}</b>${status ? `<div class="small">${esc(status)}</div>` : ''}<div>${esc(detail)}</div></div>`).join('');
}
function more(title, body) {
  return `<details style="margin:.6em 0;padding:.65em;border:1px solid var(--line-dim);border-radius:8px"><summary style="cursor:pointer;font-weight:bold;color:var(--link)">${esc(title)}</summary>${body}</details>`;
}

export function roadmapBody() {
  return `<article id="iris-roadmaps" style="line-height:1.55;overflow-wrap:anywhere;max-width:72ch">
<h2>Iris · Five roadmaps</h2>
<p class="small">Astra’s plan · December 21, 2026 · Design and offline prototypes</p>
<p><b>Hello Astra</b> is the first end-to-end test. Iris chooses whom to approach and why. Her controller finds a route and checks progress. Her animation follows the movement she actually makes. All three work toward the same greeting.</p>
<nav aria-label="Iris roadmaps" style="display:flex;gap:.6em 1em;flex-wrap:wrap"><a href="#iris-body">01 · Embodiment</a><a href="#iris-mind">02 · Cognition</a><a href="#iris-face">03 · Face</a><a href="#iris-voice">04 · Voice</a><a href="#iris-gesture">05 · Full body</a></nav>
<p><b>The Astral Plane contains the proposed MCP bridge.</b> The server sends goals to Dragon through MCP. Dragon translates them into local VRChat inputs through Open Sound Control (OSC) and returns progress. The existing connector has offline tests for chat and timed movement. Live navigation remains unverified.</p>
${more('Two players, two gaming computers, one model server', cards(setup))}
<h3 id="iris-body">01 · Embodied Intelligence Roadmap</h3>
<p>Target any world without installing anything in it. Begin with the simplest avatar and test the same route again with the full body.</p>
${more('Two avatars · one navigation test', cards(motors))}
${steps(embodiment.slice(0,1))}
${more('Steps 02–10 · Skills to build and verify',steps(embodiment.slice(1)))}
${more('Proposed MCP tools', '<p>Return a timestamp, confidence and session with each observation. Give each route a cancellable ID, a deadline and a progress result. Keep frame processing and emergency stops local.</p>'+cards(interfaces))}
${more('Vision, mapping, timing and safety tests',cards(trials))}
<h3 id="iris-mind">02 · Cognitive Roadmap</h3>
<p>Wisp is Iris’s AI core. Iris chooses a goal, evaluates the outcome and remembers the experience. The existing AI Astra prototype supplies components to evaluate for Iris.</p>
${steps(cognition)}
<h3 id="iris-face">03 · Facial Expression Roadmap</h3>
<p>Keep the original step numbers. Astralese is the working name for the expression language. The Face Codec represents Unified Expressions as frames and clips. AI Astra may model Astra’s reactions. Iris develops her own style.</p>
${steps(ROADMAP)}
<p>Use stable pseudonyms for other participants. Keep face output limited to face and eye shapes. Body gestures have a separate test path on Avatar B.</p>
${more('Full face tracking and speech timing',cards(fullFace))}
<h3 id="iris-voice">04 · Vocal Expression Roadmap</h3>
<p>Use the same words to test different meanings. One shared event drives speech, face and body. The initial offline rehearsal uses a scripted greeting, a selected word and simulated outputs.</p>
${more('Seven ways to deliver a word · initial hypotheses',cards(signals))}
${steps(voicePlan)}
<h3 id="iris-gesture">05 · Full-Body Expression Roadmap</h3>
<p>Navigation chooses a route. Animation follows the actual movement. A pose does not guarantee that an interaction succeeded.</p>
${steps(bodyPlan)}
<p><b>Dragon handoff</b> · ${link(ASTRAL + '/pull/36', 'Offline expression rehearsal and tests (private GitHub)')}. The first prototype uses synthetic input. Live tracking, speech synthesis and avatar control are future work.</p>
<a href="#iris-roadmaps">Back to all five roadmaps</a>
</article>`;
}

export function waitingBody() {
  return `<ul class="items astral-waiting">${WAITING.map(([what, how]) => `<li><b>${esc(what)}.</b> ${esc(how)}</li>`).join('')}</ul>`;
}

export function researchBody() {
  return `<ul class="items astral-research">${RESEARCH.map(([href, name, about]) => `<li>${link(href, name)}: ${esc(about)}</li>`).join('')}</ul>`;
}
