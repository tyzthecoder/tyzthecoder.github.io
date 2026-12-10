/* Names that can't be used. Tyz: add words here (lowercase, no spaces).
   Names are normalised first (0→o, 1→i/l, 3→e, 4→a, 5→s, 7→t, @→a, $→s, "_" removed)
   and then blocked if they CONTAIN any of these. */
const BLOCKLIST = [
  'fuck','fck','fuk','shit','sht','bitch','btch','cunt','dick','cock','pussy','penis','vagina','boob','tits',
  'nigg','nigga','niger','fag','retard','rape','rapist','slut','whore','wank','twat','bastard','bollock',
  'nazi','hitler','kkk','porn','sex','cum','anal','anus','arse','asshole','dildo','horny','pedo','paedo',
  'kys','killyourself','suicide','prick','spastic','tranny','chink','paki',
  'admin','moderator','tyzthecoder','tyzofficial',
];
