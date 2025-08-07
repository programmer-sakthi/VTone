import AsyncStorage from '@react-native-async-storage/async-storage';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import React, { createContext, ReactNode, useState } from 'react';
import { db } from '../firebase/firebaseConfig';

export interface ClientDetails {
  id: string;
  name: string;
  phone: string;
  gender: string;
  weight: number;
  height: number;
  profileImage?: string;
  feeDetails:{
    lastFeeDate:string;
    plan:'monthly' | 'quarterly' | 'half-yearly' | 'yearly';
  }
  notificationSent:boolean;
  points: number;
  goals: {
    targetWeight: number;
    dailyCalories: number;
    timeframe: { weeks: number };
    macros: { carbs: number; fat: number; protein: number };
  };
  accessories: string[];
  workoutPlanId: string;
  attendance: any[];
  workoutPlanIdList: Array<{
    date: string;
    workoutPlanId: string;
    exercises: Array<{
      workoutName: string;
      sets: Array<{
        reps: string;
        weight: string;
      }>;
    }>;
  }>;
  trainerRef: any;
  isPublic: boolean;
}

interface WorkoutPlan {
  id: string;
  date: string;
  lastEditor: string;
  trainerId: string;
  workoutPlanId: string;
  workoutPlanName: number;
  workoutPlanPicture: string;
  workoutPlanTime: string;
  excercies: any[];
}

type UserContextProps = {
  user: ClientDetails | null;
  setUser: (data: ClientDetails) => Promise<void>;
  refreshUser: () => Promise<void>;
  workoutPlan: WorkoutPlan | null;
  setWorkoutPlan: React.Dispatch<React.SetStateAction<WorkoutPlan | null>>;
};

export const UserContext = createContext<UserContextProps>({
  user: null,
  setUser: async () => {},
  refreshUser: async () => {},
  workoutPlan: null,
  setWorkoutPlan: async () => {},
});

export const ClientProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUserState] = useState<ClientDetails | null>(null);
  const [workoutPlan, setWorkoutPlan] = useState<WorkoutPlan | null>(null);

  // save to Firestore + AsyncStorage
  const setUser = async (data: ClientDetails) => {
    const docRef = doc(db, 'Clients', data.id);
    await setDoc(docRef, data, { merge: true });
    await AsyncStorage.setItem('userData', JSON.stringify(data));
    setUserState(data);
  };

  const refreshUser = async () => {
    if (!user) return;
    const docRef = doc(db, 'Clients', user.id);
    const snap = await getDoc(docRef);
    if (snap.exists()) {
      const data = snap.data() as ClientDetails;
      setUserState({ id: user.id, ...data });
      await AsyncStorage.setItem('userData', JSON.stringify(data));
    }
  };

  return (
    <UserContext.Provider value={{ user, setUser, refreshUser, workoutPlan, setWorkoutPlan }}>
      {children}
    </UserContext.Provider>
  );
};
