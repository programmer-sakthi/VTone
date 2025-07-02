import { addDoc, collection, deleteDoc, doc, getDocs, updateDoc } from 'firebase/firestore';
import { db } from '~/firebase/firebaseConfig';

export const addCustomFood = async (userId: string, foodData: any) => {
  const ref = collection(db, 'Clients', userId, 'CustomFoods');
  const docRef = await addDoc(ref, foodData);
  return { ...foodData, food_id: docRef.id };
};

export const getCustomFoods = async (userId: string) => {
  const ref = collection(db, 'Clients', userId, 'CustomFoods');
  const snapshot = await getDocs(ref);
  return snapshot.docs.map((docSnap) => {
    const data = docSnap.data();
    return {
      food_id: docSnap.id,
      food_name: data.food_name || '',
      food_type: data.food_type || 'custom',
      food_description: data.food_description || '',
      food_url: data.food_url || '',
      count: data.count || 0,
      unit: data.unit || '',
      calories: data.calories || 0,
      protein: data.protein || 0,
      carbs: data.carbs || 0,
      fat: data.fat || 0,
    };
  });
};

export const updateCustomFood = async (userId: string, foodId: string, foodData: any) => {
  const ref = doc(db, 'Clients', userId, 'CustomFoods', foodId);
  await updateDoc(ref, foodData);
};

export const deleteCustomFood = async (userId: string, foodId: string) => {
  const ref = doc(db, 'Clients', userId, 'CustomFoods', foodId);
  await deleteDoc(ref);
}; 