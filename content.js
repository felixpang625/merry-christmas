/*
  Edit this file to personalise the keepsake. You do not need to change any other file
  for names, notes, letters, or photos.

  How to edit
  - Replace every [TODO: ...] string with the real line. Leave the brackets off once it is real.
  - herName and myName are used on the large envelope and in the paper rooms.
  - firstChristmas is the date printed in the quiet line and the character whisper.
  - unlockDate is when the large envelope may open. Keep the timezone offset.

  How to add a photo
  - Put a JPEG or PNG in assets/photos/.
  - Set that year's photo field to the path, for example "assets/photos/2023.jpg".
  - Leave photo as "" until the file is in place.
  - If the file is missing, the year card shows a drawn fallback. It never shows a broken image.
  - photoAlt is the alt text for that photo.

  ornaments must stay at exactly three items. Those are the three notes on the tree.
*/
window.CONTENT = {
  firstChristmas: "2023-12-25",
  unlockDate: "2026-12-25T00:00:00+08:00",
  herName: "[TODO: her name]",
  myName: "[TODO: my name]",

  years: [
    {
      year: 2023,
      photo: "",
      photoAlt: "[TODO: 2023 photo alt text]",
      memory: "[TODO: 2023 memory, 2-3 lines]",
      giftGiven: "[TODO: what I gave her in 2023]",
      herReaction: "[TODO: her reaction in 2023, one line]",
      place: "[TODO: where we were in 2023]",
      state: "kept",
    },
    {
      year: 2024,
      photo: "",
      photoAlt: "[TODO: 2024 photo alt text]",
      memory: "[TODO: 2024 memory, 2-3 lines]",
      giftGiven: "[TODO: what I gave her in 2024]",
      herReaction: "[TODO: her reaction in 2024, one line]",
      place: "[TODO: where we were in 2024]",
      state: "kept",
    },
    {
      year: 2025,
      photo: "",
      photoAlt: "[TODO: 2025 photo alt text]",
      memory: "[TODO: 2025 memory, 2-3 lines]",
      giftGiven: "[TODO: what I gave her in 2025]",
      herReaction: "[TODO: her reaction in 2025, one line]",
      place: "[TODO: where we were in 2025]",
      state: "kept",
    },
    {
      year: 2026,
      photo: "",
      photoAlt: "[TODO: 2026 photo alt text]",
      memory: "[TODO: 2026 memory, still being written]",
      giftGiven: "[TODO: what I gave her in 2026]",
      herReaction: "[TODO: her reaction in 2026, one line]",
      place: "[TODO: where we were in 2026]",
      state: "still being written",
    },
  ],

  ornaments: [
    { title: "[TODO: 2026 ornament 1 title]", note: "[TODO: 2026 ornament 1 note]" },
    { title: "[TODO: 2026 ornament 2 title]", note: "[TODO: 2026 ornament 2 note]" },
    { title: "[TODO: 2026 ornament 3 title]", note: "[TODO: 2026 ornament 3 note]" },
  ],

  envelopes: [
    {
      id: "now",
      label: "open now",
      sealText: "",
      body: "[TODO: short note for the small envelope]",
      openDate: null,
    },
    {
      id: "christmas",
      label: "open on Christmas",
      sealText: "[TODO: her name in ink]",
      body: "[TODO: letter for the large envelope]",
      openDate: "2026-12-25T00:00:00+08:00",
    },
  ],

  avatar: {
    her: {
      hair: "long straight",
      hairColour: "chestnut",
      outfit: "Mrs Claus coat",
      hat: "fur-trimmed bonnet",
    },
    him: {
      hair: "short black",
      glasses: true,
      outfit: "Santa coat",
      hat: "red flop hat",
      build: "athletic",
    },
  },
};
