import { useState } from 'react';
import { View } from 'react-native';
import AddMealTabBar from '../components/navigation/AddMealTabBar';
import RecipeFoodSelection from '../components/Recipe/RecipeFoodSelection';

const RecipeFoodSelectionScreen = ({ navigation, route }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'all' | 'favorites'>('all');
  const { onSelect } = route.params || {};

  const handleTabChange = (tab: string) => {
    if (tab.toLowerCase() === 'all' || tab.toLowerCase() === 'favorites') {
      setActiveTab(tab.toLowerCase() as 'all' | 'favorites');
    }
  };

  return (
    <View className="flex-1 bg-black">
      <AddMealTabBar
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        state={{
          routes: [
            { key: 'all', name: 'All' },
            { key: 'favorites', name: 'Favorites' },
          ],
          index: activeTab === 'all' ? 0 : 1,
        }}
        navigation={{
          ...navigation,
          navigate: (tab: string) => handleTabChange(tab),
          goBack: navigation.goBack,
        }}
      />
      <RecipeFoodSelection
        searchQuery={searchQuery}
        navigation={navigation}
        onSelect={onSelect}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />
    </View>
  );
};

export default RecipeFoodSelectionScreen;
