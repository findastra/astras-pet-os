# Identifying VR users from how they move, and what it means for Iris

*How these notes were sourced (2026-12-10): Astra asked about the study that identifies VR users by their body movement, whether AI Astra (Iris) counts, and whether she needs to be altered slightly with the quantum coin. Papers were read in their full text through the alphaXiv paper reader, on USENIX's page, on PubMed Central or in the authors' own PDF; VRChat's pages were fetched directly; the titles of six arXiv papers were checked with the arXiv API. Facts marked **(read)** were read in the original text. Facts marked (search summary) rest only on search-result snippets and should be checked before the report treats them as settled. Researchers are named for credit and called "they". No VRChat users or other private people are named.*

Terms used below, in ***bold italics*** where they first appear: ***behavioral biometrics*** (recognising a person by how they do something), ***re-identification*** (matching a new recording to a known person), ***composition*** (each new noisy release of the same data gives away a little more), ***differential privacy*** and ***local differential privacy*** (calibrated random noise, added on the user's own device in the local version), ***pseudonymization***, ***uniform distribution*** and ***standard deviation***.

## Q1. Can VR users be identified from head and hand movement, and does it work in VRChat?

### Takeaway
Yes, and it is one of the best-measured results in VR privacy. A Berkeley team identified 94.33% of 55,541 Beat Saber players from 100 seconds of head and hand movement. Other teams did it in VRChat itself, with no special access and across avatars. It is weaker across weeks and across apps, but stays well above chance.

### Cited Findings
- Nair, Guo, Mattern, Wang, O'Brien, Rosenberg and Song, "Unique Identification of 50,000+ Virtual Reality Users from Head & Hand Motion Data", 32nd USENIX Security Symposium, Anaheim, August 2023, pp. 895-910 **(read)** [USENIX](https://www.usenix.org/conference/usenixsecurity23/presentation/nair-identification); [arXiv 2302.08927](https://arxiv.org/abs/2302.08927)
  - Data: 2,669,886 replays from 55,541 players across 713,013 sessions, from the BeatLeader leaderboard; more than 40 countries and 20 device types. Each replay records the headset and both controllers "every time a frame is rendered by the game, usually 60 to 144 times per second" **(read)**
  - Method: 5 minutes of enrolment per person, sessions split between training and testing, hierarchical LightGBM on 232 features **(read)**
  - Results: 94.33% from 100 s; 92.78% from 1 min; 73.20% from 10 s; about 48.45% from one 2 s sample; right player in the top three 97.25%. Players with 100 or more replays (about 5,000): over 99.5% **(read)**
  - The best single features are the headset's maximum height and arm-length proxies, but motion gives 73.9% of the entropy gain, static features 22.9% and context 3.2% **(read)**
  - Stated limits: features made for Beat Saber, so other apps are unclear; self-reported height and handedness labels **(read)**
- Miller, Herrera, Jun, Landay and Bailenson, *Scientific Reports* 10:17404 (2020): 511 people watching five 360-degree videos on an HTC Vive, identified 95.3% of the time (chance about 0.2%). The authors: "nonverbal data should be understood by the public and by researchers as personally identifying data" **(read)** [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC7567078/)
- Miller, Nair and others, "Effect of Duration and Delay on the Identifiability of VR Motion" (2024): framed around social VR (it names VRChat), 183 people in 8 weekly sessions. Across sessions, about 5 minutes of data: 49.18%; within one session: 71.70% **(read)** [arXiv 2407.18380](https://arxiv.org/abs/2407.18380)
- Schach, Rack, McMahan and Latoschik, *Frontiers in Virtual Reality* 7 (2026): 49 people, 5 apps including a social-VR conversation. Same app 83.1% on average; across apps 18.0% (chance 5.8%). The authors call the cross-app threat "moderate at best" for now **(read)** [DOI 10.3389/frvir.2026.1743491](https://doi.org/10.3389/frvir.2026.1743491)
- AvatarHunter: Meng, Zhan, Li, Du, Zhu and Shen, *IEEE Transactions on Mobile Computing* 23(12), 2024. Run in VRChat: four accounts with invisible avatars filmed other avatars' gait "without requiring any permissions". 10 volunteers with 10 avatars on Meta Quest 2: 92.1% closed-world, 66.9% with an avatar the attacker had never seen. The feature extractor is "resistant to changes in the avatar's appearance" **(read)** [PDF](https://m64he.github.io/paper_sshen/2024/meng2024deanonymizing.pdf)
- Sabra and others, ACM WiSec '24: filmed VRChat avatars from other avatars' viewpoints and matched them to phone and smartwatch motion, 37.3% top-1 in an optimised setting **(read)** [NSF PAR](https://par.nsf.gov/servlets/purl/10590920)
- Nair and others, "Inferring Private Personal Attributes of VR Users from Head and Hand Motion Data" (2023): over 40 of about 50 attributes inferable from the same kind of data, including height 86.7%, country 81.7% and age 78.3% per user **(read)** [arXiv 2305.19198](https://arxiv.org/abs/2305.19198)
- A 2026 survey of 134 papers: "A user may change their avatar, but the avatar still retains the person's movement patterns" **(read)** [arXiv 2609.00711](https://arxiv.org/abs/2609.00711)

### Inferences
- The risk is highest when an attacker has seen the person before in the same app, and lowest across apps and weeks. VRChat is one app that people use for years, which is the strong case.
- A desktop player who moves with buttons has no tracked head or hands, so these results do not carry over to them directly.

### Gaps
- No study found on identifying desktop (non-VR) players from avatar movement; AvatarHunter and Sabra et al. used Quest 2 VR users.
- Venues not checked on the publishers' pages: arXiv 2407.18380 and 2305.19198.

## Q2. Can face-tracking values identify a person, and does VRChat share them?

### Takeaway
Yes. Abstract face-tracking values (blendshapes, not video) identified people about 90% of the time within the same sessions, though much less a week later. A person's face movement stays recognisable when it drives someone else's face. VRChat sends the full set of face-tracking values to everyone in the instance.

### Cited Findings
- FacialMotionID: Castro, Hanisch, Fallahi and Strufe (2025). 116 people, Vive, Pico and Meta headsets, avatar blendshape data. Random split: 90% overall (Pico 98%, Vive 94%, Meta 88%; chance 2%). Across sessions about a week apart: best 43% (chance 4%). Across headsets: 63%. Face, eye and head together: 99%. Emotion 86%; spoken text 96%, so "lip reading may be possible", even when muted **(read)** [arXiv 2507.11138](https://arxiv.org/abs/2507.11138)
  - The authors: facial motion "might not be stable enough to reliable identify individuals over long periods of time", and "Facial motion data is a behavioral biometric factor that can be used for identification, so it should be treated as such when sharing it online" **(read)**
- BehaVR: Jarin, Duan, Trimananda, Cui, Elmalaki and Markopoulou (2024). 20 people, 20 apps, Quest Pro. Facial expressions alone: at least 95% in 17 of 20 apps. "around 18 − 20 seconds of data across body motion and facial expression for up to 90%" **(read)** [arXiv 2308.07304](https://arxiv.org/abs/2308.07304)
- VR ProfiLens (USEC 2026): Quest Pro face data is 64 OpenXR values, mapped to 31 action units; across 10 apps including VRChat, personal attributes were inferred at up to about 90% F1 from face, eye and head or hand data **(read)** [arXiv 2601.12563](https://arxiv.org/abs/2601.12563)
- Avatar Fingerprinting: Prashnani, Nagano, De Mello, Luebke and Gallo (NVIDIA). Verifies who drives a synthetic talking head "independent of the facial appearance": average AUC 0.85, 0.83 on generators not seen in training, weaker for less expressive people. "driving individuals have uniquely identifying dynamic motion signatures, which are also preserved in the synthetic videos that they drive" **(read)** [arXiv 2305.03713](https://arxiv.org/abs/2305.03713); published at ECCV 2024 (search summary)
- Aziz and Komogortsev (2025): 38 people; gaze alone 62.5%, head 60.0%, hands 42.5%, all three 75.0% (chance 2.6%). Defences are "only as effective as their 'weakest link'" **(read)** [arXiv 2411.12766](https://arxiv.org/abs/2411.12766)
- VRChat, "Face Tracking" (last updated 29 October 2026): "VRChat synchronizes the full set of Unified Expressions tracking data to remote viewers"; "This does not consume your custom synced parameter budget"; sync "can be lossy"; "Nearby avatars receive higher-fidelity tracking" **(read)** [VRChat Creator Docs](https://creators.vrchat.com/avatars/face-tracking/)
- VRChat, "OSC Face Tracking" (last updated 26 October 2026): apps send `/tracking/face/v1` as one 102-byte blob, one byte per Unified Expressions key; "VRChat synchronizes received face tracking data to remote viewers" **(read)** [VRChat Creator Docs](https://creators.vrchat.com/avatars/face-tracking/osc)
- VRChat's Privacy Policy (effective 23 October 2026), on camera face tracking: "Your avatar's resulting facial animation is sent to other users in real time, like its other movements, and is not stored." The word "biometric" does not appear **(read)** [VRChat Privacy Policy](https://hello.vrchat.com/privacy)

### Inferences
- Anyone in an instance receives an avatar's face values, so face movement is as exposed as body movement.
- Within-session matching is the easy case (up to 98%). A replayed clip of a moment other people already saw live is closer to that case than to the week-apart one.

### Gaps
- No identification study found that uses Apple ARKit blendshapes or VRChat's own synced face values.
- VRChat gives no rate or precision for its lossy face sync.
- Venues not checked on the publishers' pages: arXiv 2507.11138, 2308.07304 and 2411.12766.

## Q3. Does a small random change hide someone, and what does?

### Takeaway
No study tested exactly a ±10% random change to one person's replayed face values. Every test of small or "unnoticed" random noise left people clearly identifiable, partly because noise averages away over many samples. What came close to chance changed *how* the person moves while keeping *what* they do: a learned anonymizer, or one change for the whole sequence made inside a motion model.

### Cited Findings
- Nair, Miller, Wang, Huang, Rack, Latoschik and O'Brien, "Effect of Data Degradation on Motion Re-Identification", IEEE WoWMoM 2024: 500 users. Gaussian noise from σ = 0.1 m to 5 m: 100% per-user up to σ = 2.0 m, over 90% at 5 m. One frame per second, positions rounded to 1 m, or only the left hand's rotation magnitude: still 100% at the session level. "a user is more likely to run into user experience issues through the obfuscation than to successfully anonymize the data through signal degradation" **(read)** [arXiv 2407.18378](https://arxiv.org/abs/2407.18378)
- AvatarHunter's own defence: Gaussian noise on joint rotations (not head or hands), "subtly controlled to remain unnoticed by users", cut attack success only to 58% closed-world and 50% open-world, on simulated full-body tracking (78% open-world without noise) **(read)** [PDF](https://m64he.github.io/paper_sshen/2024/meng2024deanonymizing.pdf)
- MetaGuard: Nair, Munilla Garrido and Song, "Going Incognito in the Metaverse", UIST '23: local differential privacy noise on height, wingspan, IPD, room size, voice pitch and more, re-randomised each session, with a "High Privacy" mode meant for VRChat **(read)** [arXiv 2208.05604](https://arxiv.org/abs/2208.05604)
  - Against full motion classifiers on 1,000 users, MetaGuard still allowed 57.4-81.3% to an unaware attacker and 79.5-96.3% to one trained on MetaGuard output ("up to 96% identifiable") **(read)** [arXiv 2311.05090](https://arxiv.org/abs/2311.05090)
- Deep Motion Masking: Nair, Guo, O'Brien, Rosenberg and Song (2023). A learned real-time anonymizer, "analogous to a real-time voice changer for movement patterns". Unmodified 90.3-96.5%; with it, 1.5-3.7% to an unaware attacker and 0.1-3.5% to an adapted one. In a 182-person study, viewers judged a replay altered 18% of the time when it was untouched, 24% for Deep Motion Masking, 65% for MetaGuard and 71% for AI-generated motion. Cost: 6.5 cm and about 5° of change, under 1 ms. A machine classifier still tells its output apart almost 100% of the time **(read)** [arXiv 2311.05090](https://arxiv.org/abs/2311.05090)
- Pantomime: Hanisch, Todt and Strufe (2025). Full-body noise added inside a foundation motion model's latent space: identification as low as 10% (from 83% and 96%) with natural-looking motion (224-person study). One fixed random vector for the whole sequence worked better than new noise for each pose: "Adding different noise vectors to two similar poses makes it easier to separate the noise from the underlying data". Noise added straight to raw positions looked "very unnatural" **(read)** [arXiv 2501.07149](https://arxiv.org/abs/2501.07149)
- Carr, Xu and Lu (2024): plain retargeting onto another skeleton cut 85.0% to about 20% top-1 but still looked like the actor's "action style"; privacy-centred retargeting 6.48-12.02%; per-frame noise models reached 3-9% only by "destroying the motion utility" **(read)** [arXiv 2405.05428](https://arxiv.org/abs/2405.05428)
- Gaze: David-John, Hosfelt, Butler and Jain, IEEE TVCG 2021: Gaussian noise of 10° cut identification from 85% to 30%; the mechanisms "do not eliminate the possibility of weak identification" **(read)** [arXiv 2102.01770](https://arxiv.org/abs/2102.01770). Steil, Hagestedt, Huang and Bulling, ETRA '19: noise added to raw data "could easily be removed by smoothing" **(read)** [arXiv 1812.08000](https://arxiv.org/abs/1812.08000)

### Inferences
- A random factor drawn uniformly between 0.9 and 1.1 (a ***uniform distribution***) has a ***standard deviation*** of s = a ÷ √3 = 0.10 ÷ 1.732 ≈ 0.058. The average of n such factors has s ÷ √n, so after 100 reactions 0.058 ÷ 10 ≈ 0.006, about 0.6%. This is the averaging the degradation paper relies on, and the reason privacy research tracks ***composition***.
- One factor per clip, as in Pantomime's better mode, resists smoothing better than per-frame jitter, but a factor that changes every clip still averages out. A factor picked once and kept (a fixed style) does not average out against the person, because it never wobbles around them.
- The source of the random bits does not appear in any of these results; only the size and shape of the change matter.

### Gaps
- No study found on ±10% random scaling of face-tracking values, or on an AI replaying one person's short face clips.
- Venues not checked on the publishers' pages: arXiv 2311.05090, Pantomime (PoPETs 2026 per a citation) and Carr et al. (ICCV 2025 per a citation).

## Q4. What it means for Iris

### Takeaway
Iris's body cannot give Astra away: the VRChat connector moves her with chatbox lines and button presses on VRChat's OSC input, like a desktop player, so none of Astra's movement is in it. Her face could. As The Astral Plane previews it today, it replays one of Astra's own recorded reaction clips with one random strength and one random speed, each within 10%, from the quantum coin. That keeps the clip's shape and averages away, quantum bits or not. Making Iris's expressions from the Face Codec's words in her own style, picked once, and testing them before step 5 would address it. These are ideas, not tested; Astra decides.

### Cited Findings
- The VRChat connector "Sends chatbox lines and button presses (move, turn, jump, stop) to VRChat's OSC input, on this PC only" **(read)** [system-map.json](../../system-map.json)
- VRChat's input addresses (`/input/Vertical`, `/input/Horizontal`, `/input/Jump`, `/input/Run` and others) drive a player like a controller; "Some will only work in Desktop or VR modes" **(read)** [VRChat OSC as Input Controller](https://docs.vrchat.com/docs/osc-as-input-controller)
- The Astral Plane's reaction learner "picks one of her closest reaction clips and varies it by at most 10%. A preview only, with no way to send to VRChat" **(read)** [the paper's face tools table](../../reports/Face%20tracking%20avatars%20and%20quantum%20simulation.md#the-astral-plane-got-four-face-tools-tested-but-never-run-live)
- Astra, 2026-11-17: "VRChat AI Astra was NAMED Iris." Iris is not Astra and not a copy of her; the face tools are "a tool for Iris to use when creating herself" **(read)** [reports/README.md](../../reports/README.md)

### Inferences
- Iris's face values would be Astra's ***biometric data***, and anyone in Iris's instances receives them.
- Astra records her reactions while playing with other people, who see her face live, so a replayed clip is the easy same-session case.
- The roadmap's noise fingerprint (fitting blink timing and drift back to neutral to Astra's recordings) would copy her identity into Iris; fitted for Iris instead, it gives Iris her own rhythm.
- A ***re-identification test*** before step 5 (a recogniser trained on face data from many people, with Astra's recordings among them, shown Iris's face) would check the result. Astra's recordings stay on her PC; whether a fitting public face dataset exists was not checked.
- The same results apply to Astra as a player: her head, hands, eyes and face can link her sessions whatever avatar she wears.

### Gaps
- Nothing was run against VRChat, and no recogniser was trained on face data.
- Iris's chat text (writing style, ***stylometry***) and voice could link her to Astra in other ways; not covered.
- Whether VRChat's Terms (13.2(i) and (j), automated means) cover an AI agent using VRChat's own OSC: no official statement found **(read)** [VRChat Terms](https://hello.vrchat.com/legal)
