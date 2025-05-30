import { createMaterialTopTabNavigator } from '@react-navigation/material-top-tabs';
import { useState } from 'react';
import { Provider as PaperProvider } from 'react-native-paper';
import StepOne from '~/screens/client/pages/onboarding/StemOne';
import StepThree from '~/screens/client/pages/onboarding/StepThree';
import StepTwo from '~/screens/client/pages/onboarding/StepTwo';

interface FormData {
  gender: string;
  weight: string;
  height: string;
  targetWeight: string;
  timeframe: string;
  dailyCalories: string;
  macros: {
    protein: string;
    carbs: string;
    fat: string;
  };
}

const Tab = createMaterialTopTabNavigator();

export default function OnboardingNavigation() {
  const [formData, setFormData] = useState<FormData>({
    gender: 'Male',
    weight: '',
    height: '',
    targetWeight: '',
    timeframe: '',
    dailyCalories: '',
    macros: {
      protein: '',
      carbs: '',
      fat: '',
    },
  });

  return (
    <PaperProvider>
      <Tab.Navigator
        screenOptions={{
          tabBarIndicatorStyle: { backgroundColor: 'transparent' },
          tabBarStyle: { backgroundColor: '#000' },
          tabBarShowLabel: false,
        }}>
        <Tab.Screen name="StepOne">
          {() => <StepOne formData={formData} setFormData={setFormData} />}
        </Tab.Screen>
        <Tab.Screen name="StepTwo">
          {() => <StepTwo formData={formData} setFormData={setFormData} />}
        </Tab.Screen>
        <Tab.Screen name="StepThree">
          {() => <StepThree formData={formData} setFormData={setFormData} />}
        </Tab.Screen>
      </Tab.Navigator>
    </PaperProvider>
  );
}
