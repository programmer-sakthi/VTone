import { collection, query, where, getDocs, doc } from "firebase/firestore";
import { db } from "~/firebase/firebaseConfig";

interface WeightProgressEntry {
  date: string;
  weight: number;
}

interface ExerciseSet {
  reps: string;
  weight: string;
}

interface Exercise {
  workoutName: string;
  sets: ExerciseSet[];
}

interface WorkoutPlanIdEntry {
  date: string;
  workoutPlanId: string;
  exercises?: Exercise[];
}

interface Client {
  id: string;
  name: string;
  email: string;
  gender: string;
  height: number;
  phone: string;
  trainer: string; // Trainer reference as a string
  weight: number;
  profilePicture: string; // URL for the profile picture
  workoutPlanId?: string;
  dietPlanId?: string;
  weightProgress?: WeightProgressEntry[];
  dailyCalories?: number | null;
  workoutPlanIdList?: WorkoutPlanIdEntry[]; // <-- Add this line
}

const fetchClientsByTrainer = async (trainerId: string): Promise<Client[]> => {
  try {
    // Create a reference to the trainer document
    const trainerRef = doc(db, "Trainers", trainerId);

    // Query the Clients collection where the trainer reference matches the given trainer ID
    const clientsQuery = query(collection(db, "Clients"), where("trainer", "==", trainerRef));
    const querySnapshot = await getDocs(clientsQuery);

    // Map the query results to an array of Client objects
    const clients: Client[] = [];
    for (const docSnap of querySnapshot.docs) {
      const data = docSnap.data();
      const client: Client = {
        id: docSnap.id,
        name: data.name,
        email: data.email,
        gender: data.gender,
        height: data.height,
        phone: data.phone,
        trainer: data.trainer.path,
        weight: data.weight,
        profilePicture: data.profileImage || `https://res.cloudinary.com/defxi9pxp/image/upload/v1747158189/defaultprofile_lalunz.jpg`,
        dailyCalories: data?.goals?.dailyCalories ?? 0,
        workoutPlanIdList: Array.isArray(data.workoutPlanIdList)
          ? data.workoutPlanIdList.map((entry: any) => ({
              date: entry.date,
              workoutPlanId: entry.workoutPlanId,
              exercises: Array.isArray(entry.exercises)
                ? entry.exercises.map((exercise: any) => ({
                    workoutName: exercise.workoutName,
                    sets: Array.isArray(exercise.sets)
                      ? exercise.sets.map((set: any) => ({
                          reps: set.reps,
                          weight: set.weight
                        }))
                      : []
                  }))
                : []
            }))
          : [],
      };

      if (data.workoutPlanId) {
        client.workoutPlanId = data.workoutPlanId;
      }
      if (data.dietPlanId) {
        client.dietPlanId = data.dietPlanId;
      }

      // Fetch WeightProgress subcollection if it exists
      const weightProgressRef = collection(db, "Clients", docSnap.id, "WeightProgress");
      const weightProgressSnapshot = await getDocs(weightProgressRef);
      if (!weightProgressSnapshot.empty) {
        client.weightProgress = weightProgressSnapshot.docs.map((wpDoc) => {
          const wpData = wpDoc.data();
          return {
            date: wpData.date,
            weight: wpData.weight,
          };
        });
      }

      clients.push(client);
    }

    return clients;
  } catch (error) {
    console.error("Error fetching clients by trainer:", error);
    throw error;
  }
};

export { fetchClientsByTrainer };