import { ReligiousBelief, ZodiacSign } from "../types/db";

export const WELCOME_CAROUSEL_DATA = [
  {
    title: "Meethouse",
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
  "Medical",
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


export const ZODIAC_OPTIONS: {
  id: ZodiacSign;
  name: string;
  symbol: string;
}[] = [
    { id: "aries", name: "Aries", symbol: "♈" },
    { id: "taurus", name: "Taurus", symbol: "♉" },
    { id: "gemini", name: "Gemini", symbol: "♊" },
    { id: "cancer", name: "Cancer", symbol: "♋" },
    { id: "leo", name: "Leo", symbol: "♌" },
    { id: "virgo", name: "Virgo", symbol: "♍" },
    { id: "libra", name: "Libra", symbol: "♎" },
    { id: "scorpio", name: "Scorpio", symbol: "♏" },
    {
      id: "sagittarius",
      name: "Sagittarius",
      symbol: "♐",
    },
    {
      id: "capricorn",
      name: "Capricorn",
      symbol: "♑",
    },
    { id: "aquarius", name: "Aquarius", symbol: "♒" },
    { id: "pisces", name: "Pisces", symbol: "♓" },
  ];

export const RELIGIOUS_BELIEF_OPTIONS: {
  id: ReligiousBelief;
  name: string;
  icon: string;
}[] = [
    {
      id: "hindu",
      name: "Hindu",
      icon: "om",
    },
    {
      id: "muslim",
      name: "Muslim",
      icon: "star-crescent",
    },
    {
      id: "christian",
      name: "Christian",
      icon: "cross",
    },
    {
      id: "sikh",
      name: "Sikh",
      icon: "khanda",
    },
    {
      id: "buddhist",
      name: "Buddhist",
      icon: "meditation",
    },
    {
      id: "jain",
      name: "Jain",
      icon: "hands-pray",
    },
    {
      id: "jewish",
      name: "Jewish",
      icon: "star-david",
    },
    {
      id: "agnostic",
      name: "Agnostic",
      icon: "help-circle-outline",
    },
    {
      id: "atheist",
      name: "Atheist",
      icon: "account-question-outline",
    },
    {
      id: "spiritual",
      name: "Spiritual",
      icon: "meditation",
    },
    {
      id: "other",
      name: "Other",
      icon: "dots-horizontal-circle-outline",
    },
    {
      id: "prefer_not_to_say",
      name: "Prefer not to say",
      icon: "eye-off-outline",
    },
  ];

export const VIBE_OPTIONS = [
  "Introvert",
  "Ambivert",
  "Chill",
  "Adventurous",
  "Curious",
  "Creative",
  "Workaholic",
  "Night owl",
  "Early bird",
];

export const MEETUP_FREQUENCY_OPTIONS = [
  {
    id: "every_day",
    label: "Every day",
    icon: "calendar-today",
  },
  {
    id: "few_times_week",
    label: "A few times a week",
    icon: "calendar-week",
  },
  {
    id: "once_week",
    label: "Once a week",
    icon: "calendar-check",
  },
  {
    id: "few_times_month",
    label: "A few times a month",
    icon: "calendar-month",
  },
  {
    id: "whenever",
    label: "Whenever something comes up",
    icon: "calendar-clock",
  },
] as const;