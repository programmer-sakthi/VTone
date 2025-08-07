import { collection, doc, getDoc, getDocs, setDoc } from 'firebase/firestore';
import { db } from '../../firebase/firebaseConfig';

interface MealItem {
  food_name: string;
  quantity: number;
  unit: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  food_description?: string;
  food_id?: string;
  food_type?: string;
  food_url?: string;
}

interface MealData {
  [key: string]: MealItem[];
}

export const addMeal = async (
  clientId: string,
  mealType: string,
  mealData: MealItem,
  date: string
): Promise<void> => {
  try {
    const clientRef = doc(db, 'Clients', clientId);
    const mealsRef = collection(clientRef, 'Meals');
    const mealDocRef = doc(mealsRef, date);

    // Get existing meal document
    const mealDoc = await getDoc(mealDocRef);
    const existingData = mealDoc.exists() ? mealDoc.data() : {};

    // Update the specific meal type array
    const updatedMeals = {
      ...existingData,
      [mealType]: [...(existingData[mealType] || []), mealData],
    };

    // Save the updated data
    await setDoc(mealDocRef, updatedMeals);
  } catch (error) {
    console.error('Error adding meal:', error);
    throw error;
  }
};

export const getMeals = async (clientId: string, date: string): Promise<MealData | null> => {
  try {
    const clientRef = doc(db, 'Clients', clientId);
    const mealsRef = collection(clientRef, 'Meals');
    const mealDocRef = doc(mealsRef, date);
    const mealDoc = await getDoc(mealDocRef);
    console.log(mealDoc.exists())
    if (mealDoc.exists()) {
      return mealDoc.data() as MealData;
    }
    return null;
  } catch (error) {
    console.error('Error getting meals:', error);
    throw error;
  }
};

export const getAllMeals = async (clientId: string): Promise<{ [date: string]: MealData }> => {
  try {
    const clientRef = doc(db, 'Clients', clientId);
    const mealsRef = collection(clientRef, 'Meals');
    const mealsSnapshot = await getDocs(mealsRef);

    const meals: { [date: string]: MealData } = {};
    mealsSnapshot.forEach((doc) => {
      meals[doc.id] = doc.data() as MealData;
    });

    return meals;
  } catch (error) {
    console.error('Error getting all meals:', error);
    throw error;
  }
};

export const deleteMealItem = async (
  clientId: string,
  date: string,
  mealType: string,
  itemIndex: number
): Promise<void> => {
  try {
    const clientRef = doc(db, 'Clients', clientId);
    const mealsRef = collection(clientRef, 'Meals');
    const mealDocRef = doc(mealsRef, date);

    // Get existing meal document
    const mealDoc = await getDoc(mealDocRef);
    if (!mealDoc.exists()) {
      throw new Error('Meal document not found');
    }

    const existingData = mealDoc.data() as MealData;
    const mealItems = existingData[mealType] || [];

    // Remove the item at the specified index
    mealItems.splice(itemIndex, 1);

    // Update the document with the modified meal items
    await setDoc(mealDocRef, {
      ...existingData,
      [mealType]: mealItems,
    });
  } catch (error) {
    console.error('Error deleting meal item:', error);
    throw error;
  }
};
