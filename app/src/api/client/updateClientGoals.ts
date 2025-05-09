import { doc, updateDoc } from "firebase/firestore";
import { db } from "~/firebase/firebaseConfig";

interface ClientGoals {
  targetWeight: number;
  dailyCalories: number;
  timeframe: {
    weeks: number;
  };
  macros: {
    carbs: number;
    fat: number;
    protein: number;
  };
}

export const updateClientGoals = async (clientId: string, goals: ClientGoals): Promise<void> => {
  try {
    const clientRef = doc(db, "Clients", clientId);
    await updateDoc(clientRef, {
      goals: {
        targetWeight: goals.targetWeight,
        dailyCalories: goals.dailyCalories,
        timeframe: {
          weeks: goals.timeframe?.weeks || 0,
        },
        macros: {
          carbs: goals.macros.carbs,
          fat: goals.macros.fat,
          protein: goals.macros.protein,
        },
      },
    });
  } catch (error) {
    console.error("Error updating client goals:", error);
    throw error;
  }
};
