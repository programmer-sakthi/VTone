export interface Notification {
  id: number;
  name: string;
  time: string;
  date: string;
  message: string;
  image: string;
  action?: boolean;
}

export interface GroupedNotifications {
  [date: string]: Notification[];
}

export interface FormData {
  gender: string;
  age: string;
  goal: string;
  weight: string;
  height: string;
}
