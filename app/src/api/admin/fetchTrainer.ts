import { collection, getDocs } from "firebase/firestore";
import { db } from "~/Firebase/FirebaseConfig";


const handleFetchTrainer = async () => {
    const TrainerCollectionRef = collection(db, "Trainers");
    const querySnapshot = await getDocs(TrainerCollectionRef);

    querySnapshot.forEach((item)=> {
        console.log(item.data())
    })

}

export { handleFetchTrainer };
