export interface JournalEntry {
  imgUrl: string;
  rating: number;
  categories: string[];
  date: string;
  description: string;
}
export type Day = {
  date: Date;
  month: number;
  year: number;
  isCurrentMonth?: boolean;
  isToday?: boolean;
};

export type Week = Day[];
