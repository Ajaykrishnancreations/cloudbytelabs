export const languages = [
  { code: "en", label: "English" },
  { code: "ta", label: "தமிழ்" },
  { code: "hi", label: "हिंदी" },
  { code: "ml", label: "മലയാളം" },
  { code: "kn", label: "ಕನ್ನಡ" },
];
export const courseSlugs = [
  "salesforce",
  "mern-stack",
  "ui-ux",
  "python",
] as const;
/** Web app address of scripts/google-sheet.gs, ending in /exec. It can only add rows, so it is safe to be public. */
export const sheetUrl: string =
  "https://script.google.com/macros/s/AKfycbwUY-ZdqsABEig-xjca2v7adClt96eVhZTSFhq9LJvdvXdkIHXriKMvVo7o_DQdhZCrlQ/exec";
