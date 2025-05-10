export interface Set {
  weight: string;
  reps: string;
}

export interface Exercise {
  id: number;
  img: string;
  name: string;
  sets: Set[];
  targetMuscles: string[];
  video?: string | null ;
}
