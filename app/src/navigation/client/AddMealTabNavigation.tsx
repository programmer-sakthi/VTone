import { View, Text } from 'react-native'
import React from 'react'
import { createMaterialTopTabNavigator } from '@react-navigation/material-top-tabs';
import AddMealTabBar from '~/screens/client/components/navigation/AddMealTabBar';
import AddMealScreen from '~/screens/client/pages/AddMeal';
import { useRoute } from '@react-navigation/native';
import FavoriteMeals from '~/screens/client/pages/FavoriteMeals';
import MyRecipies from '~/screens/client/pages/MyRecipies';

const AddMealTabNavigation = ({navigation} : any) => {
    const Tab = createMaterialTopTabNavigator();
    const [searchQuery, setSearchQuery] = React.useState('');
    const params = useRoute().params;
  return (
    <Tab.Navigator
      tabBar={(props) => <AddMealTabBar {...props} searchQuery = { searchQuery } setSearchQuery = { setSearchQuery }/>}
    >
      <Tab.Screen name="All" initialParams={params} >
        {() => <AddMealScreen searchQuery={searchQuery} navigation={navigation}/>}
      </Tab.Screen>
      <Tab.Screen name="Favorites" initialParams={params} >
        {() => <FavoriteMeals searchQuery={searchQuery} navigation={navigation} />}
      </Tab.Screen>
      <Tab.Screen name="My Recipies" initialParams={params}>
        {() => <MyRecipies searchQuery={searchQuery} navigation={navigation} />}
      </Tab.Screen>
    </Tab.Navigator>
  )
}

export default AddMealTabNavigation