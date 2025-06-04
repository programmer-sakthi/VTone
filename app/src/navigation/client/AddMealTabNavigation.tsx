import { createMaterialTopTabNavigator } from '@react-navigation/material-top-tabs';
import { useRoute } from '@react-navigation/native';
import React from 'react';
import AddMealTabBar from '~/screens/client/components/navigation/AddMealTabBar';
import AddMealScreen from '~/screens/client/pages/AddMeal';
import FavoriteMeals from '~/screens/client/pages/FavoriteMeals';
import MyRecipies from '~/screens/client/pages/MyRecipies';

const AddMealTabNavigation = ({ navigation, route }: any) => {
  const Tab = createMaterialTopTabNavigator();
  const [searchQuery, setSearchQuery] = React.useState('');
  // Prefer route.params if available, fallback to useRoute().params
  const params = (route && route.params) || useRoute().params || {};
  return (
    <Tab.Navigator
      tabBar={(props) => (
        <AddMealTabBar {...props} searchQuery={searchQuery} setSearchQuery={setSearchQuery} />
      )}>
      <Tab.Screen name="All" initialParams={params}>
        {() => <AddMealScreen searchQuery={searchQuery} navigation={navigation} />}
      </Tab.Screen>
      <Tab.Screen name="Favorites" initialParams={params}>
        {() => <FavoriteMeals searchQuery={searchQuery} navigation={navigation} />}
      </Tab.Screen>
      <Tab.Screen name="My Recipies" initialParams={params}>
        {(tabProps) => (
          <MyRecipies
            {...tabProps}
            searchQuery={searchQuery}
            navigation={navigation}
            route={tabProps.route}
          />
        )}
      </Tab.Screen>
    </Tab.Navigator>
  );
};

export default AddMealTabNavigation;
