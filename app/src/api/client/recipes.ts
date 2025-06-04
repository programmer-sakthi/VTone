import { collection, deleteDoc, doc, getDoc, getDocs, setDoc } from 'firebase/firestore';
import { db } from '~/firebase/firebaseConfig';

interface RecipeItem {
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

interface Recipe {
  name: string;
  items: RecipeItem[];
  created_at: Date;
  id?: string;
}

interface FirestoreRecipe extends Omit<Recipe, 'created_at'> {
  created_at: any; // Firestore timestamp
}

export const createRecipe = async (userId: string, recipe: Recipe) => {
  try {
    const clientRef = doc(db, 'clients', userId);
    const recipesRef = collection(clientRef, 'recipes');
    const recipeDoc = doc(recipesRef);
    
    await setDoc(recipeDoc, {
      ...recipe,
      created_at: new Date(),
    });

    return true;
  } catch (error) {
    console.error('Error creating recipe:', error);
    throw error;
  }
};

export const getRecipes = async (userId: string) => {
  try {
    const clientRef = doc(db, 'clients', userId);
    const recipesRef = collection(clientRef, 'recipes');
    const recipesSnapshot = await getDocs(recipesRef);
    
    const recipes: Recipe[] = [];
    recipesSnapshot.forEach((doc) => {
      const data = doc.data() as FirestoreRecipe;
      recipes.push({
        id: doc.id,
        name: data.name,
        items: data.items,
        created_at: data.created_at.toDate(),
      });
    });

    return recipes;
  } catch (error) {
    console.error('Error getting recipes:', error);
    throw error;
  }
};

export const getRecipe = async (userId: string, recipeId: string) => {
  try {
    const clientRef = doc(db, 'clients', userId);
    const recipeRef = doc(clientRef, 'recipes', recipeId);
    const recipeDoc = await getDoc(recipeRef);
    
    if (recipeDoc.exists()) {
      const data = recipeDoc.data() as FirestoreRecipe;
      return {
        id: recipeDoc.id,
        name: data.name,
        items: data.items,
        created_at: data.created_at.toDate(),
      };
    }
    return null;
  } catch (error) {
    console.error('Error getting recipe:', error);
    throw error;
  }
};

export const deleteRecipe = async (userId: string, recipeId: string) => {
  try {
    const clientRef = doc(db, 'clients', userId);
    const recipeRef = doc(clientRef, 'recipes', recipeId);
    await deleteDoc(recipeRef);
    return true;
  } catch (error) {
    console.error('Error deleting recipe:', error);
    throw error;
  }
};