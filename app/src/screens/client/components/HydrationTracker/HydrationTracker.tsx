import { AntDesign } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { SafeAreaView, StatusBar, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { addHydration, fetchHydration } from '~/api/client/hydration';
import { EditModal } from './EditModal';
import { GlassControls } from './GlassControls';
import { ProgressBar } from './ProgressBar';

interface HydrationData {
  glassCount: number;
  targetGlassCount: number;
  date: string;
}

export const HydrationTracker = () => {
  const [glassCount, setGlassCount] = useState(0);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [tempGlassCount, setTempGlassCount] = useState(0);
  const [totalGlasses, setTotalGlasses] = useState(16);
  const [tempTotalGlasses, setTempTotalGlasses] = useState(16);
  const glassSize = 250; // ml

  useEffect(() => {
    const loadHydration = async () => {
      try {
        const hydrationData = await fetchHydration();
        setGlassCount(hydrationData.glassCount);
        setTotalGlasses(hydrationData.targetGlassCount);
      } catch (error) {
        console.error('Error fetching hydration data:', error);
      }
    };
    loadHydration();
  }, []);

  useEffect(() => {
    const updateHydration = async () => {
      try {
        await addHydration(glassCount, totalGlasses);
      } catch (error) {
        console.error('Error updating hydration data:', error);
      }
    };
    updateHydration();
  }, [glassCount, totalGlasses]);

  const handleDecrease = () => {
    if (glassCount > 0) {
      setGlassCount(glassCount - 1);
    }
  };

  const handleIncrease = () => {
    if (glassCount < totalGlasses) {
      setGlassCount(glassCount + 1);
    }
  };

  const openModal = () => {
    setTempGlassCount(glassCount);
    setTempTotalGlasses(totalGlasses);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
  };

  const saveModalChanges = () => {
    setGlassCount(Math.min(tempGlassCount, tempTotalGlasses));
    setTotalGlasses(tempTotalGlasses);
    setIsModalOpen(false);
  };

  const handleModalDecrease = () => {
    if (tempGlassCount > 0) {
      setTempGlassCount(tempGlassCount - 1);
    }
  };

  const handleModalIncrease = () => {
    if (tempGlassCount < tempTotalGlasses) {
      setTempGlassCount(tempGlassCount + 1);
    }
  };

  const handleGoalDecrease = () => {
    if (tempTotalGlasses > 1) {
      setTempTotalGlasses(tempTotalGlasses - 1);
      if (tempGlassCount > tempTotalGlasses - 1) {
        setTempGlassCount(tempTotalGlasses - 1);
      }
    }
  };

  const handleGoalIncrease = () => {
    if (tempTotalGlasses < 24) {
      setTempTotalGlasses(tempTotalGlasses + 1);
    }
  };

  const progressPercentage = (glassCount / totalGlasses) * 100;
  const fillPercentage = Math.min(progressPercentage, 100);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />

      <View style={styles.header}>
        <Text style={styles.headerText}>
          {glassCount} of {totalGlasses} Glasses
        </Text>
        <TouchableOpacity style={styles.editButton} onPress={openModal}>
          <AntDesign name="edit" size={24} color="#333" />
        </TouchableOpacity>
      </View>

      <ProgressBar progressPercentage={progressPercentage} />

      <GlassControls
        glassCount={glassCount}
        totalGlasses={totalGlasses}
        fillPercentage={fillPercentage}
        onDecrease={handleDecrease}
        onIncrease={handleIncrease}
      />

      <Text style={styles.glassInfo}>1 Glass ({glassSize} ml)</Text>

      <EditModal
        isVisible={isModalOpen}
        onClose={closeModal}
        onSave={saveModalChanges}
        tempGlassCount={tempGlassCount}
        tempTotalGlasses={tempTotalGlasses}
        glassSize={glassSize}
        onGlassCountDecrease={handleModalDecrease}
        onGlassCountIncrease={handleModalIncrease}
        onGoalDecrease={handleGoalDecrease}
        onGoalIncrease={handleGoalIncrease}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  headerText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#ef4444',
  },
  editButton: {
    padding: 4,
  },
  glassInfo: {
    textAlign: 'center',
    fontSize: 18,
    color: '#333',
  },
});
