// Factual GP podium classifications from Formula1.com's 2021–2025 race calendars.
// Each record is [date, winner, second, third]. No Sprint events are included.
// Retired drivers who have no matching game ID cannot receive the rating credit.
export const HISTORICAL_GP = [
  // 2021
  [20210328,"HAM","VER","BOT"],
  [20210418,"VER","HAM","NOR"],
  [20210502,"HAM","VER","BOT"],
  [20210509,"HAM","VER","BOT"],
  [20210523,"VER","SAI","NOR"],
  [20210606,"PER","HISTVETTEL","GAS"],
  [20210620,"VER","HAM","PER"],
  [20210627,"VER","HAM","BOT"],
  [20210704,"VER","BOT","NOR"],
  [20210718,"HAM","LEC","BOT"],
  [20210801,"OCO","HAM","SAI"],
  [20210829,"VER","RUS","HAM"],
  [20210905,"VER","HAM","BOT"],
  [20210912,"HISTRICCIARDO","NOR","BOT"],
  [20210926,"HAM","VER","SAI"],
  [20211010,"BOT","VER","PER"],
  [20211024,"VER","HAM","PER"],
  [20211107,"VER","HAM","PER"],
  [20211114,"HAM","VER","BOT"],
  [20211121,"HAM","VER","ALO"],
  [20211205,"HAM","VER","BOT"],
  [20211212,"VER","HAM","SAI"],
  // 2022
  [20220320,"LEC","SAI","HAM"],
  [20220327,"VER","LEC","SAI"],
  [20220410,"LEC","PER","RUS"],
  [20220424,"VER","PER","NOR"],
  [20220508,"VER","LEC","SAI"],
  [20220522,"VER","PER","RUS"],
  [20220529,"PER","SAI","VER"],
  [20220612,"VER","PER","RUS"],
  [20220619,"VER","SAI","HAM"],
  [20220703,"SAI","PER","HAM"],
  [20220710,"LEC","VER","HAM"],
  [20220724,"VER","HAM","RUS"],
  [20220731,"VER","HAM","RUS"],
  [20220828,"VER","PER","SAI"],
  [20220904,"VER","RUS","LEC"],
  [20220911,"VER","LEC","RUS"],
  [20221002,"PER","LEC","SAI"],
  [20221009,"VER","PER","LEC"],
  [20221023,"VER","HAM","LEC"],
  [20221030,"VER","HAM","PER"],
  [20221113,"RUS","HAM","SAI"],
  [20221120,"VER","LEC","PER"],
  // 2023
  [20230305,"VER","PER","ALO"],
  [20230319,"PER","VER","ALO"],
  [20230402,"VER","HAM","ALO"],
  [20230430,"PER","VER","LEC"],
  [20230507,"VER","PER","ALO"],
  [20230528,"VER","ALO","OCO"],
  [20230604,"VER","HAM","RUS"],
  [20230618,"VER","ALO","HAM"],
  [20230702,"VER","LEC","PER"],
  [20230709,"VER","NOR","HAM"],
  [20230723,"VER","NOR","PER"],
  [20230730,"VER","PER","LEC"],
  [20230827,"VER","ALO","GAS"],
  [20230903,"VER","PER","SAI"],
  [20230917,"SAI","NOR","HAM"],
  [20230924,"VER","NOR","PIA"],
  [20231008,"VER","PIA","NOR"],
  [20231022,"VER","NOR","SAI"],
  [20231029,"VER","HAM","LEC"],
  [20231105,"VER","NOR","ALO"],
  [20231118,"VER","LEC","PER"],
  [20231126,"VER","LEC","RUS"],
  // 2024
  [20240302,"VER","PER","SAI"],
  [20240309,"VER","PER","LEC"],
  [20240324,"SAI","LEC","NOR"],
  [20240407,"VER","PER","SAI"],
  [20240421,"VER","NOR","PER"],
  [20240505,"NOR","VER","LEC"],
  [20240519,"VER","NOR","LEC"],
  [20240526,"LEC","PIA","SAI"],
  [20240609,"VER","NOR","RUS"],
  [20240623,"VER","NOR","HAM"],
  [20240630,"RUS","PIA","SAI"],
  [20240707,"HAM","VER","NOR"],
  [20240721,"PIA","NOR","HAM"],
  [20240728,"HAM","PIA","LEC"],
  [20240825,"NOR","VER","LEC"],
  [20240901,"LEC","PIA","NOR"],
  [20240915,"PIA","LEC","RUS"],
  [20240922,"NOR","VER","PIA"],
  [20241020,"LEC","SAI","VER"],
  [20241027,"SAI","NOR","LEC"],
  [20241103,"VER","OCO","GAS"],
  [20241123,"RUS","HAM","SAI"],
  [20241201,"VER","LEC","PIA"],
  [20241208,"NOR","SAI","LEC"],
  // 2025
  [20250316,"NOR","VER","RUS"],
  [20250323,"PIA","NOR","RUS"],
  [20250406,"VER","NOR","PIA"],
  [20250413,"PIA","RUS","NOR"],
  [20250420,"PIA","VER","LEC"],
  [20250504,"PIA","NOR","RUS"],
  [20250518,"VER","NOR","PIA"],
  [20250525,"NOR","LEC","PIA"],
  [20250601,"PIA","NOR","LEC"],
  [20250615,"RUS","VER","ANT"],
  [20250629,"NOR","PIA","LEC"],
  [20250706,"NOR","PIA","HUL"],
  [20250727,"PIA","NOR","LEC"],
  [20250803,"NOR","PIA","RUS"],
  [20250831,"PIA","VER","HAD"],
  [20250907,"VER","NOR","PIA"],
  [20250921,"VER","RUS","SAI"],
  [20251005,"RUS","VER","NOR"],
  [20251019,"VER","NOR","LEC"],
  [20251026,"NOR","LEC","VER"],
  [20251109,"NOR","ANT","VER"],
  [20251122,"VER","RUS","ANT"],
  [20251130,"VER","PIA","SAI"],
  [20251207,"VER","PIA","NOR"]
];
// Season-end date, Drivers' Champion, and Constructors' Championship race drivers.
export const HISTORICAL_TITLES = [
  {
    "date": 20211212,
    "wdc": "VER",
    "wcc": [
      "HAM",
      "BOT"
    ]
  },
  {
    "date": 20221120,
    "wdc": "VER",
    "wcc": [
      "VER",
      "PER"
    ]
  },
  {
    "date": 20231126,
    "wdc": "VER",
    "wcc": [
      "VER",
      "PER"
    ]
  },
  {
    "date": 20241208,
    "wdc": "VER",
    "wcc": [
      "NOR",
      "PIA"
    ]
  },
  {
    "date": 20251207,
    "wdc": "NOR",
    "wcc": [
      "NOR",
      "PIA"
    ]
  }
];
export const HISTORICAL_RESULTS_SOURCES = [2021,2022,2023,2024,2025].map(y=>'https://www.formula1.com/en/racing/'+y);
