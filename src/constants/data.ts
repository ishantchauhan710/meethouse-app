export const WELCOME_CAROUSEL_DATA = [
  {
    title: "MeetHouse",
    subtitle:
      "Meet new people nearby for real conversations and real meetups.",
  },
  {
    title: "Real Connections",
    subtitle:
      "No endless swiping. Connect with people who actually want to meet.",
  },
  {
    title: "Safe Meetups",
    subtitle:
      "Verified profiles, meet requests and live location sharing.",
  },
  {
    title: "Start Exploring",
    subtitle:
      "Find cafés, events and people with the same interests near you.",
  },
];

export const INTEREST_OPTIONS = [
  "Networking",
  "Café",
  "Concerts",
  "Club Partner",
  "Travel",
  "Gaming",
  "Photography",
  "Gym",
  "Art",
  "Reading",
] as const;

export const LOOKING_FOR_OPTIONS = [
  "Networking",
  "Café",
  "Concerts",
  "Club Partner",
  "New Friends",
  "Study Buddy",
] as const;

export const GENDER_OPTIONS = ["Male", "Female", "Other", "Prefer not to say"] as const;

export const OCCUPATION_OPTIONS = [
  "Student",
  "Engineer",
  "Doctor",
  "Teacher",
  "Lawyer",
  "Designer",
  "Business",
  "Freelancer",
  "Marketing",
  "Sales",
  "Finance",
  "Government",
  "Creator",
  "Healthcare",
  "Other",
] as const;

export type Interest = typeof INTEREST_OPTIONS[number];
export type LookingFor = typeof LOOKING_FOR_OPTIONS[number];
export type Gender = typeof GENDER_OPTIONS[number];
export type Occupation = typeof OCCUPATION_OPTIONS[number];