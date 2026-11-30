import { mkdir, readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

const assetDir = resolve("public/images/games");
const dataPath = resolve("src/data/games.ts");
const attributionPath = resolve("public/images/games/ATTRIBUTION.md");
const cachePath = resolve(".cache/steam-games.json");
const steamSearch = "https://store.steampowered.com/api/storesearch/?l=english&cc=US&term=";
const steamAssets = (id) => [
  `https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/${id}/library_600x900_2x.jpg`,
  `https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/${id}/library_600x900.jpg`,
  `https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/${id}/library_600x900_2x.png`,
];

const games = [
  ["Sekiro: Shadows Die Twice", "Sekiro: Shadows Die Twice"],
  ["Ghost of Tsushima", "Ghost of Tsushima"],
  ["Lies of P", "Lies of P"],
  ["expedition 33", "Clair Obscur: Expedition 33"],
  ["battlefield 3", "Battlefield 3"],
  ["prince of Persia forgotton sand", "Prince of Persia: The Forgotten Sands"],
  ["assassin creed brotherhood", "Assassin's Creed Brotherhood"],
  ["batman Arkham Knight", "Batman: Arkham Knight"],
  ["Assassin’s Creed II", "Assassin's Creed II"],
  ["Assassin’s Creed Revelations", "Assassin's Creed Revelations"],
  ["Assassin’s Creed Origins", "Assassin's Creed Origins"],
  ["Assassin’s Creed Odyssey", "Assassin's Creed Odyssey"],
  ["Assassin’s Creed IV: Black Flag", "Assassin's Creed IV: Black Flag"],
  ["Battlefield: Bad Company 2", "Battlefield: Bad Company 2"],
  ["Call of Duty: Modern Warfare 2", "Call of Duty: Modern Warfare 2"],
  ["Call of Duty “MW3 remastered”", "Call of Duty: Modern Warfare 3"],
  ["Dark Souls", "Dark Souls"],
  ["Dark Souls II", "Dark Souls II"],
  ["Kingdom Come: Deliverance", "Kingdom Come: Deliverance"],
  ["Control", "Control"],
  ["God of War III", "God of War III"],
  ["Bayonetta", "Bayonetta"],
  ["Ghostrunner", "Ghostrunner"],
  ["Prince of Persia 2: The Shadow and the Flame", "Prince of Persia 2: The Shadow and the Flame"],
  ["Prince of Persia: Warrior Within", "Prince of Persia: Warrior Within"],
  ["Retro World", "Retro World"],
  ["WUCHANG: Fallen Feathers", "WUCHANG: Fallen Feathers"],
  ["Marvel’s Spider-Man: Miles Morales", "Marvel's Spider-Man: Miles Morales"],
  ["The First Berserker: Khazan", "The First Berserker: Khazan"],
  ["Grand Theft Auto: Vice City", "Grand Theft Auto: Vice City"],
  ["Grand Theft Auto: San Andreas", "Grand Theft Auto: San Andreas"],
  ["Grand Theft Auto V", "Grand Theft Auto V"],
  ["Devil May Cry 5", "Devil May Cry 5"],
  ["Blasphemous 2", "Blasphemous 2"],
  ["Need for Speed: Most Wanted — 2005", "Need for Speed: Most Wanted"],
  ["forza horizon 5", "Forza Horizon 5"],
  ["mortal kombat", "Mortal Kombat"],
  ["south of midnight", "South of Midnight"],
];

const unresolved = new Map([
  ["Call of Duty “MW3 remastered”", "Edition needs clarification."],
  ["Retro World", "Exact game/platform needs clarification."],
  ["mortal kombat", "Title/year needs clarification."],
  ["God of War III", "No verified Steam edition found."],
  ["Prince of Persia 2: The Shadow and the Flame", "No verified Steam edition found."],
  ["Prince of Persia: Warrior Within", "No verified Steam edition found."],
]);
const expectedYears = new Map([
  ["Call of Duty: Modern Warfare 2", 2009],
  ["Need for Speed: Most Wanted — 2005", 2005],
  ["Prince of Persia 2: The Shadow and the Flame", 1993],
]);
const preferredNames = new Map([
  ["Dark Souls", "DARK SOULS: REMASTERED"],
  ["Control", "CONTROL Ultimate Edition"],
  ["Ghost of Tsushima", "Ghost of Tsushima DIRECTOR'S CUT"],
]);
const localAssets = new Map([
  ["prince of Persia forgotton sand", "prince-of-persia-the-forgotten-sands.jpg"],
  ["Assassin’s Creed II", "assassins-creed-ii.jpg"],
  ["Assassin’s Creed Revelations", "assassins-creed-revelations.jpg"],
  ["Battlefield: Bad Company 2", "battlefield-bad-company-2.jpg"],
  ["Call of Duty “MW3 remastered”", "call-of-duty-modern-warfare-3-2011.jpg"],
  ["Dark Souls", "dark-souls-remastered.jpg"],
  ["God of War III", "god-of-war-iii.jpg"],
  [
    "Prince of Persia 2: The Shadow and the Flame",
    "prince-of-persia-2-the-shadow-and-the-flame.jpg",
  ],
  ["Prince of Persia: Warrior Within", "prince-of-persia-warrior-within.jpg"],
  ["Retro World", "retro-world.jpg"],
  ["Need for Speed: Most Wanted — 2005", "need-for-speed-most-wanted-2005.jpg"],
]);

const normalize = (value) =>
  value
    .toLowerCase()
    .replace(/[™®:’'“”–—-]/g, " ")
    .replace(/[^a-z0-9 ]/g, "")
    .replace(/\s+/g, " ")
    .trim();
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const isImage = (bytes) =>
  (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) ||
  (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) ||
  (bytes.toString("ascii", 0, 4) === "RIFF" && bytes.toString("ascii", 8, 12) === "WEBP");

await mkdir(assetDir, { recursive: true });
await mkdir(resolve(".cache"), { recursive: true });
let cache = {};
try {
  cache = JSON.parse(await readFile(cachePath, "utf8"));
} catch {
  /* first run */
}

for (const [title, searchTitle] of games) {
  const localAsset = localAssets.get(title);
  if (localAsset) {
    cache[title] = {
      title,
      searchTitle,
      coverPath: `/images/games/${localAsset}`,
      sourceUrl: null,
      status: "verified",
      note: "Local artwork supplied in public/images/games.",
    };
    continue;
  }
  if (cache[title]) continue;
  if (unresolved.has(title)) {
    cache[title] = { title, searchTitle, status: "unresolved", note: unresolved.get(title) };
    continue;
  }
  try {
    const searchResponse = await fetch(`${steamSearch}${encodeURIComponent(searchTitle)}`);
    if (!searchResponse.ok) throw new Error(`Steam search ${searchResponse.status}`);
    const results = (await searchResponse.json()).items ?? [];
    const expected = normalize(searchTitle);
    const exactMatches = results.filter((item) => normalize(item.name) === expected);
    const candidates = (
      exactMatches.length
        ? exactMatches
        : results.filter((item) => {
            const name = normalize(item.name);
            return name.startsWith(`${expected} `) || expected.startsWith(`${name} `);
          })
    ).filter(
      (item) =>
        !/(soundtrack|bundle|pack|upgrade|cosmetic|season pass|dlc|vip|welcome pack|treasure map)/.test(
          normalize(item.name),
        ),
    );
    const preferred = preferredNames.get(searchTitle);
    const candidate = preferred
      ? candidates.find((item) => normalize(item.name) === normalize(preferred))
      : candidates.length === 1
        ? candidates[0]
        : undefined;
    if (!candidate)
      throw new Error(candidates.length ? "multiple exact Steam matches" : "no exact Steam match");
    const detailsResponse = await fetch(
      `https://store.steampowered.com/api/appdetails?appids=${candidate.id}&l=english&cc=US`,
    );
    const details = (await detailsResponse.json())[candidate.id]?.data;
    const expectedYear = expectedYears.get(title);
    if (
      !details ||
      (expectedYear && !String(details.release_date?.date ?? "").includes(String(expectedYear)))
    ) {
      throw new Error("edition/year could not be verified");
    }
    const sourceUrl = `https://store.steampowered.com/app/${candidate.id}/`;
    let imageUrl;
    let bytes;
    for (const candidateUrl of steamAssets(candidate.id)) {
      const imageResponse = await fetch(candidateUrl);
      const candidateBytes = Buffer.from(await imageResponse.arrayBuffer());
      if (imageResponse.ok && isImage(candidateBytes)) {
        imageUrl = candidateUrl;
        bytes = candidateBytes;
        break;
      }
    }
    if (!imageUrl || !bytes) throw new Error("portrait asset was not a valid image");
    const filename = `${title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")}.jpg`;
    await writeFile(resolve(assetDir, filename), bytes);
    cache[title] = {
      title,
      searchTitle,
      steamAppId: candidate.id,
      coverPath: `/images/games/${filename}`,
      sourceUrl,
      status: "verified",
      sourceName: details.name,
    };
    console.log(`Connected: ${title} → ${details.name}`);
  } catch (error) {
    cache[title] = { title, searchTitle, status: "unresolved", note: error.message };
    console.warn(`Unresolved: ${title} (${error.message})`);
  }
  await writeFile(cachePath, JSON.stringify(cache, null, 2));
  await sleep(650);
}

const output = games.map(([title, searchTitle]) => {
  const item = cache[title] ?? { title, searchTitle, status: "unresolved", note: "Not processed." };
  return {
    title,
    searchTitle,
    steamAppId: item.steamAppId ?? null,
    coverUrl: item.coverPath ?? null,
    sourceUrl: item.sourceUrl ?? null,
    status: item.status,
    ...(item.note ? { note: item.note } : {}),
  };
});
const source = `export type GameStatus = "verified" | "ambiguous" | "unresolved";\n\nexport interface Game { title: string; searchTitle: string; steamAppId: number | null; coverUrl: string | null; sourceUrl: string | null; status: GameStatus; note?: string; }\n\nexport const GAMES: Game[] = ${JSON.stringify(output, null, 2)};\n`;
await writeFile(dataPath, source);
const credits = [
  "# Game cover attribution",
  "",
  "Downloaded from publicly accessible Steam store assets for display in this portfolio.",
  "",
  ...output
    .filter((item) => item.coverUrl)
    .map(
      (item) =>
        `- **${item.title}** — ${item.sourceUrl ?? "Local artwork supplied by the portfolio owner; original source not supplied."} — local asset: ${item.coverUrl}`,
    ),
  "",
].join("\n");
await writeFile(attributionPath, credits);
console.log(`Connected ${output.filter((item) => item.coverUrl).length}/${output.length} covers.`);
