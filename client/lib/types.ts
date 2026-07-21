export type Role = "ADMIN" | "OWNER" | "USER";

export interface User {
  id: number;
  name: string;
  role: Role;
}

export interface Booking {
  id: number;
  userId: number;
  startTime: string;
  endTime: string;
  createdAt: string;
  user?: User;
}

export interface GroupedBookings {
  user: User;
  bookings: Booking[];
}

export interface Summary {
  totalBookings: number;
  perUser: {
    userId: number;
    name: string;
    role: Role;
    totalBookings: number;
    totalMinutesBooked: number;
  }[];
}
