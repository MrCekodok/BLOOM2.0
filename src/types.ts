export type HabitType = "vape" | "cigarettes";

export interface LogEntry {
  id: string;
  date: string; // YYYY-MM-DD
  habit: HabitType;
  consumed: boolean; // true = consumed, false = clean/did not consume
  reason?: string; // what was the main reason
  solution?: string; // solution to overcome it
  timestamp: string; // ISO datetime
}

export interface PlantAvatar {
  id: string;
  name: string;
  emoji: string;
  stageName: string;
  tagline: string;
  themeColor: string;
  bgColor: string;
}

export interface Quote {
  text: string;
  author: string;
}

export interface JournalEntry {
  id: string;
  date: string; // YYYY-MM-DD
  text: string;
  timestamp: string;
}

