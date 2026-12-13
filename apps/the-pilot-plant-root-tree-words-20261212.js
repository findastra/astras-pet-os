// The Pilot Plant's Root Tree (Flowsheet Flamingo, pet program #87): the words and the Latin and Greek roots they grow
// from. Every word here was taught to Astra in chat on 2026-12-12 (her vocabulary practice: a new word every reply,
// themed rounds, a quiz and a level check), seeded the same night she asked for the tool.
// Astra, 2026-12-12: "lets do root tree as a tool for me in an existing pet"; she chose The Pilot Plant and
// "Graph + reps" (a rep counter per word, so mastered words light up).
//
// Data only: no code runs from here. Rep counts are NOT kept in this file: they stay in the browser that counts them,
// as the Natural Number Game's progress does, with export and import on the page.
// Etymologies follow the usual dictionary accounts (Merriam-Webster, Etymonline). Words that were coined by one person
// say so and name them (PAC: provenance). Where an origin is uncertain, `sure: false` says so on the page.
// Claude Opus 5.5 (claude-opus-5-5), 2026-12-12.
(function (root) {
  'use strict';

  // [id, root as written, language, meaning, family words that grow from it too, sure]
  var ROOTS = [
    // Latin
    ['limin', 'limen, limin-', 'Latin', 'threshold (the strip of floor under a door)', ['eliminate', 'preliminary']],
    ['sub', 'sub-', 'Latin', 'under, below', ['submarine', 'subtle', 'suburb']],
    ['rapt', 'rapere, rapt-', 'Latin', 'to seize, snatch', ['rapt', 'rapture', 'rapacious']],
    ['spic', 'specere, spic- / spect-', 'Latin', 'to look, see', ['conspicuous', 'spectacle', 'inspect', 'perspective']],
    ['per', 'per-', 'Latin', 'through, thoroughly', ['perfect', 'permeate', 'perennial']],
    ['ex', 'ex-', 'Latin', 'out of', ['exit', 'export', 'eliminate']],
    ['filtr', 'filtrum', 'Medieval Latin', 'felt (cloth used to strain liquids)', ['filter', 'infiltrate']],
    ['de', 'de-', 'Latin', 'down, away from', ['descend', 'detach', 'deflate']],
    ['fenestr', 'fenestra', 'Latin', 'window', ['fenestration']],
    ['ver', 'verus', 'Latin', 'true', ['verify', 'verdict', 'very']],
    ['simil', 'similis', 'Latin', 'like, resembling', ['similar', 'simile', 'simulate']],
    ['clar', 'clarus (Italian chiaro)', 'Latin', 'clear, bright', ['clarify', 'declare', 'clarity']],
    ['obscur', 'obscurus (Italian scuro)', 'Latin', 'dark, hidden', ['obscure', 'obscurity']],
    ['ob', 'ob-', 'Latin', 'against, toward, in the way', ['obstacle', 'obstruct', 'object']],
    ['fusc', 'fuscus', 'Latin', 'dark, dusky', ['fuscous']],
    ['sequ', 'sequi, secut-', 'Latin', 'to follow', ['sequel', 'sequence', 'consequence', 'persecute']],
    ['ambi', 'ambi-', 'Latin', 'both, on both sides', ['ambidextrous', 'ambiguous']],
    ['val', 'valere', 'Latin', 'to be strong, to be worth', ['value', 'valid', 'equivalent']],
    ['luc', 'lux, luc-', 'Latin', 'light', ['lucid', 'translucent', 'elucidate']],
    ['sesqui', 'sesqui-', 'Latin', 'one and a half', ['sesquicentennial']],
    ['ped', 'pes, ped-', 'Latin', 'foot', ['pedal', 'pedestrian', 'biped']],
    ['numen', 'numen, numin-', 'Latin', 'divine presence (literally "a nod" of a god)', []],
    ['crepus', 'crepusculum', 'Latin', 'twilight', []],
    ['cond', 'condere, condit-', 'Latin', 'to put away, hide', ['abscond']],
    ['re', 're-', 'Latin', 'back, again', ['return', 'rewind', 'recall']],
    ['met', 'metus', 'Latin', 'fear', []],
    ['frig', 'frigere (through French frisson)', 'Latin', 'to be cold', ['frigid', 'refrigerate']],
    ['od', 'odium (through French ennui, from "in odio")', 'Latin', 'hatred', ['odious', 'odium', 'annoy']],
    ['arbor', 'arbor', 'Latin', 'tree', ['arboretum', 'arborist', 'arbor']],
    // Greek
    ['chimair', 'khimaira', 'Greek', 'she-goat; the lion-goat-serpent monster', ['chimera']],
    ['phil', 'philos', 'Greek', 'loving, fond of', ['philosophy', 'bibliophile', 'philanthropy']],
    ['math', 'mathēma', 'Greek', 'learning, what is learned', ['mathematics', 'polymath']],
    ['auto', 'autos', 'Greek', 'self', ['automatic', 'autonomy', 'autograph']],
    ['didakt', 'didaskein, didakt-', 'Greek', 'to teach', ['didactic']],
    ['mnem', 'mnēmē', 'Greek', 'memory', ['amnesia', 'amnesty']],
    ['log', 'logos, lexis (legein)', 'Greek', 'word, speech, study', ['dialogue', 'logic', 'dyslexia']],
    ['etym', 'etymos', 'Greek', 'true', ['etymon']],
    ['morph', 'morphē', 'Greek', 'form, shape', ['metamorphosis', 'amorphous']],
    ['skeu', 'skeuos', 'Greek', 'vessel, tool, equipment', []],
    ['apo', 'apo-', 'Greek', 'away from', ['apology', 'apostrophe', 'apocalypse']],
    ['trop', 'tropos (trepein)', 'Greek', 'a turn, to turn', ['tropic', 'heliotrope', 'trophy']],
    ['phan', 'phainein', 'Greek', 'to show, to appear', ['phantom', 'phenomenon', 'fantasy']],
    ['palin', 'palin', 'Greek', 'again, back', ['palindrome']],
    ['psest', 'psēn', 'Greek', 'to scrape, rub', []],
    ['ken', 'kenos', 'Greek', 'empty', ['cenotaph']],
    ['ops', 'opsis', 'Greek', 'sight, a view', ['synopsis', 'optic', 'autopsy']],
    ['syn', 'syn-', 'Greek', 'together, with', ['synthesis', 'synchronize', 'symphony']],
    ['krete', 'Krētē', 'Greek', 'Crete (Plutarch: Cretans uniting against a common enemy)', []],
    ['lakon', 'Lakōn', 'Greek', 'a Spartan, from Laconia', []],
    // Other languages
    ['ersatz', 'Ersatz (ersetzen)', 'German', 'replacement, to replace', []],
    ['gestalt', 'Gestalt', 'German', 'form, shape, figure', []],
    ['bolwerc', 'bolwerc', 'Middle Dutch', 'bole (tree trunk) + werc (work): a log rampart', []],
    ['hir', 'hir + aeth', 'Welsh', 'long + grief (the usual account; disputed)', [], false],
    // Coined by one person
    ['koenig', 'John Koenig', 'Coined', 'The Dictionary of Obscure Sorrows (2009 onward), invented words for unnamed feelings', []],
    ['tennov', 'Dorothy Tennov', 'Coined', 'psychologist; coined the word in Love and Limerence (1979)', []]
  ];

  // [word, how to say it, what it means, roots (first = where its leaf grows), memory hook, round it came from]
  var WORDS = [
    ['chimeric', 'ky-MEER-ik', 'Made of parts from different origins fused into one.', ['chimair'], 'The chimera: lion, goat and serpent in one body. AI security people are chimeric: hacker, ML researcher and linguist.', 'Chat'],
    ['liminal', 'LIM-in-ul', 'On the threshold between two states; in between.', ['limin'], 'Limen is the strip of floor under a doorway. Liminal Doors is built on the root.', 'Chat'],
    ['subliminal', 'sub-LIM-in-ul', 'Below the threshold of conscious perception.', ['limin', 'sub'], 'Sub (under) + limen (threshold): it slips in under the door of your attention.', 'Chat'],
    ['sonder', 'SON-der', 'The sudden realization that every stranger has a life as vivid and complex as yours.', ['koenig'], 'A coined word (John Koenig), not in most dictionaries, but widely used.', 'Chat'],
    ['apophenia', 'ap-oh-FEE-nee-uh', 'Seeing meaningful patterns in random noise.', ['phan', 'apo'], 'Faces in clouds; a model linking unrelated facts. Coined by psychiatrist Klaus Conrad, 1958.', 'Chat'],
    ['palimpsest', 'PAL-imp-sest', 'Something written over an older layer that still shows through.', ['psest', 'palin'], 'Palin (again) + psēn (scrape): parchment scraped and written again. A repo with years of commits.', 'Chat'],
    ['hiraeth', 'HEER-eye-th', 'Welsh: homesickness for a place you cannot return to, or that never was.', ['hir'], 'The feeling a beloved VRChat world leaves after it is gone.', 'Chat'],
    ['defenestrate', 'dee-FEN-uh-strate', 'To throw someone or something out of a window.', ['fenestr', 'de'], 'De (down from) + fenestra (window). The Defenestrations of Prague, 1419 and 1618.', 'Chat'],
    ['numinous', 'NOO-min-us', 'Having a strong spiritual or awe-inspiring quality.', ['numen'], 'Standing in a cathedral, or under a huge night sky.', 'Chat'],
    ['ersatz', 'AIR-sahts', 'A fake or inferior substitute.', ['ersatz'], 'Ersatz Chrome: any browser you are forced to use.', 'Chat'],
    ['obfuscate', 'OB-fuh-skate', 'To deliberately make something unclear.', ['fusc', 'ob'], 'Ob (over) + fuscus (dark): to darken over. Malware obfuscates its code to dodge detection.', 'Security'],
    ['exfiltrate', 'EX-fil-trate', 'To secretly move data out of a system.', ['filtr', 'ex'], 'The opposite of infiltrate: the data filters out through the walls.', 'Security'],
    ['surreptitious', 'sur-ep-TISH-us', 'Done secretly, to avoid notice.', ['rapt', 'sub'], 'Sub (under) + rapere (seize): snatched from underneath. Prompt injection is surreptitious instruction.', 'Security'],
    ['bulwark', 'BULL-wark', 'A defensive wall, or anything that protects.', ['bolwerc'], 'A wall of tree trunks. A sandbox is a bulwark.', 'Security'],
    ['gestalt', 'geh-SHTALT', 'A whole perceived as more than the sum of its parts.', ['gestalt'], 'Three dots become a face.', 'Design'],
    ['chiaroscuro', 'kee-ar-oh-SKOOR-oh', 'Strong contrast between light and dark in art.', ['clar', 'obscur'], 'Italian chiaro (clear) + scuro (dark): light-dark.', 'Design'],
    ['skeuomorphic', 'skyoo-oh-MOR-fik', 'Digital design that imitates real objects.', ['skeu', 'morph'], 'Skeuos (tool) + morphē (shape): shaped like the real tool. The trash can icon.', 'Design'],
    ['verisimilitude', 'ver-ih-sih-MIL-ih-tood', 'The quality of seeming real.', ['ver', 'simil'], 'Verus (true) + similis (like): true-like. VR worlds live or die by it.', 'Design'],
    ['kenopsia', 'keh-NOP-see-uh', 'The eerie feeling of a usually busy place that is now empty.', ['ken', 'ops', 'koenig'], 'Kenos (empty) + opsis (sight). Coined by John Koenig; liminal\'s emotional cousin.', 'Emotions'],
    ['frisson', 'free-SOHN', 'A sudden thrill or shiver, like goosebumps from music.', ['frig'], 'Sounds like "free shiver".', 'Emotions'],
    ['limerence', 'LIM-er-ence', 'Intense, obsessive infatuation with someone.', ['tennov'], 'Made up from nothing by Dorothy Tennov: no root, which is rare.', 'Emotions'],
    ['ennui', 'on-WEE', 'Listless boredom; weary dissatisfaction.', ['od'], 'From Latin "in odio", in hatred: boredom you loathe. Annoy is its sibling.', 'Emotions'],
    ['meticulous', 'meh-TIK-yuh-lus', 'Extremely careful and precise.', ['met'], 'From metus (fear): careful because you fear a mistake.', 'Level check'],
    ['ambivalent', 'am-BIV-uh-lent', 'Having two conflicting feelings at once.', ['ambi', 'val'], 'Ambi (both) + valere (be strong): both pulls are strong. Coined in German by Eugen Bleuler, 1910. Not ambiguous, which is about meaning.', 'Level check'],
    ['laconic', 'luh-KON-ik', 'Using very few words.', ['lakon'], 'Spartans of Laconia were famous for terse replies.', 'Level check'],
    ['obsequious', 'ob-SEE-kwee-us', 'Too eager to please or obey; fawning.', ['sequ', 'ob'], 'Ob (toward) + sequi (follow): always following. What an AI should not be.', 'Level check'],
    ['perspicacious', 'pur-spih-KAY-shus', 'Having keen insight; quick to notice.', ['spic', 'per'], 'Per (through) + specere (look): sees right through. Not pertinacious (stubborn).', 'Level check'],
    ['recondite', 'REK-un-dite', 'Little known; understood by only a few.', ['cond', 're'], 'Re (back) + condere (hide): hidden away. Abliteration is recondite.', 'Level check'],
    ['crepuscular', 'krih-PUS-kyuh-ler', 'Of twilight; active at dawn and dusk.', ['crepus'], 'Not nocturnal (night) or diurnal (day): the in-between hours.', 'Level check'],
    ['sesquipedalian', 'ses-kwih-puh-DAY-lee-un', 'Given to using long words; long-worded.', ['ped', 'sesqui'], 'A foot and a half long (Horace\'s "sesquipedalia verba"). A long word for long words.', 'Level check'],
    ['apotropaic', 'ap-uh-truh-PAY-ik', 'Intended to ward off evil.', ['trop', 'apo'], 'Apo (away) + trepein (turn): turns evil away. A firewall is apotropaic.', 'Level check'],
    ['lucubration', 'loo-kyoo-BRAY-shun', 'Laborious study or work done late at night.', ['luc'], 'Lux (light): working by lamplight. Your 9 pm build sessions.', 'Level check'],
    ['etymology', 'et-ih-MOL-uh-jee', 'The study of where words come from and how their meanings changed.', ['etym', 'log'], 'Etymos (true) + logos (word): the true account of a word.', 'Roots'],
    ['philomath', 'FIL-oh-math', 'A lover of learning.', ['phil', 'math'], 'Philos (loving) + mathēma (learning).', 'Roots'],
    ['autodidact', 'aw-toh-DY-dakt', 'A self-taught person.', ['auto', 'didakt'], 'Autos (self) + didaktos (taught).', 'Roots'],
    ['syncretic', 'sin-KRET-ik', 'Blending ideas from different systems into one.', ['syn', 'krete'], 'Plutarch\'s Cretans, who united against a common enemy. Your projects are syncretic.', 'Roots'],
    ['mnemonic', 'nih-MON-ik', 'A device that helps you remember.', ['mnem'], 'Mnēmē (memory). The first m is silent.', 'Roots'],
    ['lexicon', 'LEK-sih-kon', 'The full vocabulary of a person, language or field.', ['log'], 'Lexis (word). This tree is your lexicon.', 'Roots'],
    ['arborescent', 'ar-buh-RES-ent', 'Tree-like in shape or branching.', ['arbor'], 'Arbor (tree). The word this tree was planted with.', 'Roots']
  ];

  var api = {
    SCHEMA: 'the-pilot-plant-root-tree-words-v1',
    MASTERED_AT: 10, // reps (Astra frames habits in repetitions, not time)
    ROOTS: ROOTS.map(function (r) {
      return { id: r[0], root: r[1], lang: r[2], meaning: r[3], family: r[4], sure: r[5] !== false };
    }),
    WORDS: WORDS.map(function (w) {
      return { word: w[0], say: w[1], meaning: w[2], roots: w[3], hook: w[4], round: w[5], added: '2026-12-12' };
    })
  };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.RootTreeWords = api;
})(typeof window !== 'undefined' ? window : this);
