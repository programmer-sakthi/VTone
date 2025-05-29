import { createMaterialTopTabNavigator } from '@react-navigation/material-top-tabs';
import { Provider as PaperProvider } from 'react-native-paper';
import StepOne from '~/screens/client/pages/onboarding/StemOne';
import StepTwo from '~/screens/client/pages/onboarding/StepTwo';
import { useState } from 'react';
import { FormData } from '~/types/Notification';


const Tab = createMaterialTopTabNavigator();

export default function OnboardingNavigation() {
  const [formData, setFormData] = useState<FormData>({
    gender: 'Male',
    age: '',
    goal: '',
    weight: '',
    height: ''
  });

  return (
    <PaperProvider>
        <Tab.Navigator
          screenOptions={{
            tabBarIndicatorStyle: { backgroundColor: 'transparent' },
            tabBarStyle: { backgroundColor: '#000' },
            tabBarShowLabel: false
          }}
        >
          <Tab.Screen name="StepOne">
            {() => <StepOne formData={formData} setFormData={setFormData} />}
          </Tab.Screen>
          <Tab.Screen name="StepTwo">
            {() => <StepTwo formData={formData} setFormData={setFormData} />}
          </Tab.Screen>
        </Tab.Navigator>
    </PaperProvider>
  );
}
