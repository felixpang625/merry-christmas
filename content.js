/*
  Edit this file to personalise the keepsake. You do not need to change any other file
  for names, notes, letters, or photos.

  How to edit
  - Replace every [TODO: ...] string with the real line. Leave the brackets off once it is real.
  - herName and myName are used on the large envelope and in the paper rooms.
  - firstChristmas is the date the keepsake starts from.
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
      photo: "assets/photos/2023.png",
      photoAlt: "A castle tower against a pale sky, with a small moon below.",
      memory: "Although we didn't spend christmas day together, we did spend christmas eve together and went to disneyland, this is when we frequented the happy valley playground! I also vividly remember getting a gingerbread man, and nothing went wrong!",
      giftGiven: "[TODO: what I gave her in 2023]",
      herReaction: "[TODO: her reaction in 2023, one line]",
      place: "[TODO: where we were in 2023]",
      state: "kept",
    },
    {
      year: 2024,
      photo: "assets/photos/2024.png",
      photoAlt: "A tall decorated Christmas tree in a wooden hall, with someone standing beside it.",
      memory: "This year we did spend christmas day together, as we got dinner at AMC! However the highlight for me during this festive period had to be our trip to Phuket. I'm hoping we can revisit again soon as I had so much fun doing the many different activities together. (one of the most memorable parts had to be your mrs. claus cosplay!)",
      giftGiven: "[TODO: what I gave her in 2024]",
      herReaction: "[TODO: her reaction in 2024, one line]",
      place: "[TODO: where we were in 2024]",
      state: "kept",
    },
    {
      year: 2025,
      photo: "assets/photos/2025.png",
      photoAlt: "A dim room looking out through glass to trees and hills in Hakone.",
      memory: "2025 was sadly not a great year for us Christmas wise (as I don't have any photos, this is why I put a photo of hakone), however, we did spend Christmas with our respective familes! #lovetoseeit. No matter the case, I'm glad I get to celebrate the entire Christmas period with you, hopefully we can do something this year too!",
      giftGiven: "[TODO: what I gave her in 2025]",
      herReaction: "[TODO: her reaction in 2025, one line]",
      place: "[TODO: where we were in 2025]",
      state: "kept",
    },
    {
      year: 2026,
      photo: "",
      photoAlt: "[TODO: 2026 photo alt text]",
      memory: "Although I do have an exam to take in the morning, I'm hoping to be able to get back to HK by the afternoon, I would love to take you on a Christmas date and spend time with you.",
      giftGiven: "[TODO: what I gave her in 2026]",
      herReaction: "[TODO: her reaction in 2026, one line]",
      place: "[TODO: where we were in 2026]",
      state: "still being written",
      ask: "Would you like to spend Christmas with me?",
    },
  ],

  ornaments: [
    { title: "[TODO: 2026 ornament 1 title]", note: "[TODO: 2026 ornament 1 note]" },
    { title: "[TODO: 2026 ornament 2 title]", note: "[TODO: 2026 ornament 2 note]" },
    { title: "[TODO: 2026 ornament 3 title]", note: "[TODO: 2026 ornament 3 note]" },
  ],

  talk: [
    { who: "him", text: "I wonder what we should do for christmas" },
    { who: "her", text: "hmm, I'm not too sure" },
    { who: "him", text: "actually, I have an idea!" },
  ],

  letter: {
    title: "Merry Christmas Nicole!",
    body: [
      "Thank you for sticking by my side through thick and thin, I know this year has been a year of transitions and change, but I hope that your love for me hasn't changed :3.",
      "Christmas is the season of giving, but you've already given me plenty, and I hope I can return the favour infinitefold one day. Remember that I'm always here for you and by your side no matter what, I'm so so so proud of you and am so grateful that I can spend another Christmas with you.",
      "p.s click the door on the house!",
    ],
  },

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
