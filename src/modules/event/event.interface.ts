export interface IEvent {
  title: string;
  description: string;
  category: string;
  date: string;
  location: string;
  total_seats: number;
  price: number;
  organizer_id?: number | null;
}

export interface IUpdateEvents {
  title?: string | null;
  description?: string | null;
  category?: string | null;
  date?: string | null;
  location?: string | null;
  total_seats?: number | null;
  price?: number | null;
}
