export type GameStatus = "verified" | "ambiguous" | "unresolved";

export interface Game { title: string; searchTitle: string; steamAppId: number | null; coverUrl: string | null; sourceUrl: string | null; status: GameStatus; note?: string; }

export const GAMES: Game[] = [
  {
    "title": "Sekiro: Shadows Die Twice",
    "searchTitle": "Sekiro: Shadows Die Twice",
    "steamAppId": 814380,
    "coverUrl": "/images/games/sekiro-shadows-die-twice.jpg",
    "sourceUrl": "https://store.steampowered.com/app/814380/",
    "status": "verified"
  },
  {
    "title": "Ghost of Tsushima",
    "searchTitle": "Ghost of Tsushima",
    "steamAppId": 2215430,
    "coverUrl": "/images/games/ghost-of-tsushima.jpg",
    "sourceUrl": "https://store.steampowered.com/app/2215430/",
    "status": "verified"
  },
  {
    "title": "Lies of P",
    "searchTitle": "Lies of P",
    "steamAppId": 1627720,
    "coverUrl": "/images/games/lies-of-p.jpg",
    "sourceUrl": "https://store.steampowered.com/app/1627720/",
    "status": "verified"
  },
  {
    "title": "expedition 33",
    "searchTitle": "Clair Obscur: Expedition 33",
    "steamAppId": 1903340,
    "coverUrl": "/images/games/expedition-33.jpg",
    "sourceUrl": "https://store.steampowered.com/app/1903340/",
    "status": "verified"
  },
  {
    "title": "battlefield 3",
    "searchTitle": "Battlefield 3",
    "steamAppId": 1238820,
    "coverUrl": "/images/games/battlefield-3.jpg",
    "sourceUrl": "https://store.steampowered.com/app/1238820/",
    "status": "verified"
  },
  {
    "title": "prince of Persia forgotton sand",
    "searchTitle": "Prince of Persia: The Forgotten Sands",
    "steamAppId": null,
    "coverUrl": "/images/games/prince-of-persia-the-forgotten-sands.jpg",
    "sourceUrl": null,
    "status": "verified",
    "note": "Local artwork supplied in public/images/games."
  },
  {
    "title": "assassin creed brotherhood",
    "searchTitle": "Assassin's Creed Brotherhood",
    "steamAppId": 48190,
    "coverUrl": "/images/games/assassin-creed-brotherhood.jpg",
    "sourceUrl": "https://store.steampowered.com/app/48190/",
    "status": "verified"
  },
  {
    "title": "batman Arkham Knight",
    "searchTitle": "Batman: Arkham Knight",
    "steamAppId": 208650,
    "coverUrl": "/images/games/batman-arkham-knight.jpg",
    "sourceUrl": "https://store.steampowered.com/app/208650/",
    "status": "verified"
  },
  {
    "title": "Assassin’s Creed II",
    "searchTitle": "Assassin's Creed II",
    "steamAppId": null,
    "coverUrl": "/images/games/assassins-creed-ii.jpg",
    "sourceUrl": null,
    "status": "verified",
    "note": "Local artwork supplied in public/images/games."
  },
  {
    "title": "Assassin’s Creed Revelations",
    "searchTitle": "Assassin's Creed Revelations",
    "steamAppId": null,
    "coverUrl": "/images/games/assassins-creed-revelations.jpg",
    "sourceUrl": null,
    "status": "verified",
    "note": "Local artwork supplied in public/images/games."
  },
  {
    "title": "Assassin’s Creed Origins",
    "searchTitle": "Assassin's Creed Origins",
    "steamAppId": 582160,
    "coverUrl": "/images/games/assassin-s-creed-origins.jpg",
    "sourceUrl": "https://store.steampowered.com/app/582160/",
    "status": "verified"
  },
  {
    "title": "Assassin’s Creed Odyssey",
    "searchTitle": "Assassin's Creed Odyssey",
    "steamAppId": 812140,
    "coverUrl": "/images/games/assassin-s-creed-odyssey.jpg",
    "sourceUrl": "https://store.steampowered.com/app/812140/",
    "status": "verified"
  },
  {
    "title": "Assassin’s Creed IV: Black Flag",
    "searchTitle": "Assassin's Creed IV: Black Flag",
    "steamAppId": 242050,
    "coverUrl": "/images/games/assassin-s-creed-iv-black-flag.jpg",
    "sourceUrl": "https://store.steampowered.com/app/242050/",
    "status": "verified"
  },
  {
    "title": "Battlefield: Bad Company 2",
    "searchTitle": "Battlefield: Bad Company 2",
    "steamAppId": null,
    "coverUrl": "/images/games/battlefield-bad-company-2.jpg",
    "sourceUrl": null,
    "status": "verified",
    "note": "Local artwork supplied in public/images/games."
  },
  {
    "title": "Call of Duty: Modern Warfare 2",
    "searchTitle": "Call of Duty: Modern Warfare 2",
    "steamAppId": 10180,
    "coverUrl": "/images/games/call-of-duty-modern-warfare-2.jpg",
    "sourceUrl": "https://store.steampowered.com/app/10180/",
    "status": "verified"
  },
  {
    "title": "Call of Duty “MW3 remastered”",
    "searchTitle": "Call of Duty: Modern Warfare 3",
    "steamAppId": null,
    "coverUrl": "/images/games/call-of-duty-modern-warfare-3-2011.jpg",
    "sourceUrl": null,
    "status": "verified",
    "note": "Local artwork supplied in public/images/games."
  },
  {
    "title": "Dark Souls",
    "searchTitle": "Dark Souls",
    "steamAppId": null,
    "coverUrl": "/images/games/dark-souls-remastered.jpg",
    "sourceUrl": null,
    "status": "verified",
    "note": "Local artwork supplied in public/images/games."
  },
  {
    "title": "Dark Souls II",
    "searchTitle": "Dark Souls II",
    "steamAppId": 236430,
    "coverUrl": "/images/games/dark-souls-ii.jpg",
    "sourceUrl": "https://store.steampowered.com/app/236430/",
    "status": "verified"
  },
  {
    "title": "Kingdom Come: Deliverance",
    "searchTitle": "Kingdom Come: Deliverance",
    "steamAppId": 379430,
    "coverUrl": "/images/games/kingdom-come-deliverance.jpg",
    "sourceUrl": "https://store.steampowered.com/app/379430/",
    "status": "verified"
  },
  {
    "title": "Control",
    "searchTitle": "Control",
    "steamAppId": 870780,
    "coverUrl": "/images/games/control.jpg",
    "sourceUrl": "https://store.steampowered.com/app/870780/",
    "status": "verified"
  },
  {
    "title": "God of War III",
    "searchTitle": "God of War III",
    "steamAppId": null,
    "coverUrl": "/images/games/god-of-war-iii.jpg",
    "sourceUrl": null,
    "status": "verified",
    "note": "Local artwork supplied in public/images/games."
  },
  {
    "title": "Bayonetta",
    "searchTitle": "Bayonetta",
    "steamAppId": 460790,
    "coverUrl": "/images/games/bayonetta.jpg",
    "sourceUrl": "https://store.steampowered.com/app/460790/",
    "status": "verified"
  },
  {
    "title": "Ghostrunner",
    "searchTitle": "Ghostrunner",
    "steamAppId": 1139900,
    "coverUrl": "/images/games/ghostrunner.jpg",
    "sourceUrl": "https://store.steampowered.com/app/1139900/",
    "status": "verified"
  },
  {
    "title": "Prince of Persia 2: The Shadow and the Flame",
    "searchTitle": "Prince of Persia 2: The Shadow and the Flame",
    "steamAppId": null,
    "coverUrl": "/images/games/prince-of-persia-2-the-shadow-and-the-flame.jpg",
    "sourceUrl": null,
    "status": "verified",
    "note": "Local artwork supplied in public/images/games."
  },
  {
    "title": "Prince of Persia: Warrior Within",
    "searchTitle": "Prince of Persia: Warrior Within",
    "steamAppId": null,
    "coverUrl": "/images/games/prince-of-persia-warrior-within.jpg",
    "sourceUrl": null,
    "status": "verified",
    "note": "Local artwork supplied in public/images/games."
  },
  {
    "title": "Retro World",
    "searchTitle": "Retro World",
    "steamAppId": null,
    "coverUrl": "/images/games/retro-world.jpg",
    "sourceUrl": null,
    "status": "verified",
    "note": "Local artwork supplied in public/images/games."
  },
  {
    "title": "WUCHANG: Fallen Feathers",
    "searchTitle": "WUCHANG: Fallen Feathers",
    "steamAppId": 2277560,
    "coverUrl": "/images/games/wuchang-fallen-feathers.jpg",
    "sourceUrl": "https://store.steampowered.com/app/2277560/",
    "status": "verified"
  },
  {
    "title": "Marvel’s Spider-Man: Miles Morales",
    "searchTitle": "Marvel's Spider-Man: Miles Morales",
    "steamAppId": 1817190,
    "coverUrl": "/images/games/marvel-s-spider-man-miles-morales.jpg",
    "sourceUrl": "https://store.steampowered.com/app/1817190/",
    "status": "verified"
  },
  {
    "title": "The First Berserker: Khazan",
    "searchTitle": "The First Berserker: Khazan",
    "steamAppId": 2680010,
    "coverUrl": "/images/games/the-first-berserker-khazan.jpg",
    "sourceUrl": "https://store.steampowered.com/app/2680010/",
    "status": "verified"
  },
  {
    "title": "Grand Theft Auto: Vice City",
    "searchTitle": "Grand Theft Auto: Vice City",
    "steamAppId": 1546990,
    "coverUrl": "/images/games/grand-theft-auto-vice-city.jpg",
    "sourceUrl": "https://store.steampowered.com/app/1546990/",
    "status": "verified"
  },
  {
    "title": "Grand Theft Auto: San Andreas",
    "searchTitle": "Grand Theft Auto: San Andreas",
    "steamAppId": 1547000,
    "coverUrl": "/images/games/grand-theft-auto-san-andreas.jpg",
    "sourceUrl": "https://store.steampowered.com/app/1547000/",
    "status": "verified"
  },
  {
    "title": "Grand Theft Auto V",
    "searchTitle": "Grand Theft Auto V",
    "steamAppId": 3240220,
    "coverUrl": "/images/games/grand-theft-auto-v.jpg",
    "sourceUrl": "https://store.steampowered.com/app/3240220/",
    "status": "verified"
  },
  {
    "title": "Devil May Cry 5",
    "searchTitle": "Devil May Cry 5",
    "steamAppId": 601150,
    "coverUrl": "/images/games/devil-may-cry-5.jpg",
    "sourceUrl": "https://store.steampowered.com/app/601150/",
    "status": "verified"
  },
  {
    "title": "Blasphemous 2",
    "searchTitle": "Blasphemous 2",
    "steamAppId": 2114740,
    "coverUrl": "/images/games/blasphemous-2.jpg",
    "sourceUrl": "https://store.steampowered.com/app/2114740/",
    "status": "verified"
  },
  {
    "title": "Need for Speed: Most Wanted — 2005",
    "searchTitle": "Need for Speed: Most Wanted",
    "steamAppId": null,
    "coverUrl": "/images/games/need-for-speed-most-wanted-2005.jpg",
    "sourceUrl": null,
    "status": "verified",
    "note": "Local artwork supplied in public/images/games."
  },
  {
    "title": "forza horizon 5",
    "searchTitle": "Forza Horizon 5",
    "steamAppId": 1551360,
    "coverUrl": "/images/games/forza-horizon-5.jpg",
    "sourceUrl": "https://store.steampowered.com/app/1551360/",
    "status": "verified"
  },
  {
    "title": "mortal kombat",
    "searchTitle": "Mortal Kombat",
    "steamAppId": null,
    "coverUrl": null,
    "sourceUrl": null,
    "status": "unresolved",
    "note": "Title/year needs clarification."
  },
  {
    "title": "south of midnight",
    "searchTitle": "South of Midnight",
    "steamAppId": 1934570,
    "coverUrl": "/images/games/south-of-midnight.jpg",
    "sourceUrl": "https://store.steampowered.com/app/1934570/",
    "status": "verified"
  }
];
