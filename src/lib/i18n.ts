/** Words for the screens that come in more than one language. `hi` must have every key `en` has. */
const en = { nowServing: "Now serving", next: "Next", watch: "Please watch for your token number.", room: "Room", language: "Language" };

export const dictionaries: Record<"en" | "hi", typeof en> = {
  en,
  hi: { nowServing: "अभी इनकी बारी है", next: "अगले", watch: "कृपया अपने टोकन नंबर पर ध्यान दें।", room: "कमरा", language: "भाषा" },
};
