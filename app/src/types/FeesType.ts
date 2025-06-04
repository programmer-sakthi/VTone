export interface FeesDataType {
  id: number;
  name: string;
  phone: string;
  status: string;
  dueDate: string;
  fees: number;
}

export interface ClientFilterModalProps {
    visible: boolean;
    onClose: () => void;
    selectedTrainer: string | null;
    setSelectedTrainer: (trainer: string | null) => void;
    selectedPlan: string | null;
    setSelectedPlan: (plan: string | null) => void;
    trainerNames: string[];
    PLAN_TYPES: readonly string[];
}