import { AntDesign } from '@expo/vector-icons';
import { Dimensions, Modal, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface EditModalProps {
  isVisible: boolean;
  onClose: () => void;
  onSave: () => void;
  tempGlassCount: number;
  tempTotalGlasses: number;
  glassSize: number;
  onGlassCountDecrease: () => void;
  onGlassCountIncrease: () => void;
  onGoalDecrease: () => void;
  onGoalIncrease: () => void;
}

const { width } = Dimensions.get('window');

export const EditModal = ({
  isVisible,
  onClose,
  onSave,
  tempGlassCount,
  tempTotalGlasses,
  glassSize,
  onGlassCountDecrease,
  onGlassCountIncrease,
  onGoalDecrease,
  onGoalIncrease,
}: EditModalProps) => (
  <Modal visible={isVisible} transparent={true} animationType="fade" onRequestClose={onClose}>
    <View style={styles.modalOverlay}>
      <View style={styles.modalContent}>
        <View style={styles.modalHeader}>
          <Text style={styles.modalTitle}>Edit Water Intake</Text>
          <TouchableOpacity onPress={onClose}>
            <AntDesign name="close" size={24} color="#666" />
          </TouchableOpacity>
        </View>

        <View style={styles.modalSection}>
          <Text style={styles.sectionTitle}>Current Intake</Text>
          <View style={styles.counterContainer}>
            <TouchableOpacity
              style={[
                styles.counterButton,
                tempGlassCount === 0 ? styles.disabledButton : styles.activeButton,
              ]}
              onPress={onGlassCountDecrease}
              disabled={tempGlassCount === 0}>
              <AntDesign name="minus" size={24} color={tempGlassCount === 0 ? '#ccc' : '#fff'} />
            </TouchableOpacity>

            <View style={styles.counterValueContainer}>
              <Text style={styles.counterValue}>{tempGlassCount}</Text>
              <Text style={styles.counterLabel}>glasses</Text>
            </View>

            <TouchableOpacity
              style={[
                styles.counterButton,
                tempGlassCount === tempTotalGlasses ? styles.disabledButton : styles.activeButton,
              ]}
              onPress={onGlassCountIncrease}
              disabled={tempGlassCount === tempTotalGlasses}>
              <AntDesign
                name="plus"
                size={24}
                color={tempGlassCount === tempTotalGlasses ? '#ccc' : '#fff'}
              />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.modalSection}>
          <Text style={styles.sectionTitle}>Daily Goal</Text>
          <View style={styles.counterContainer}>
            <TouchableOpacity
              style={[
                styles.counterButton,
                tempTotalGlasses === 1 ? styles.disabledButton : styles.activeButton,
              ]}
              onPress={onGoalDecrease}
              disabled={tempTotalGlasses === 1}>
              <AntDesign name="minus" size={24} color={tempTotalGlasses === 1 ? '#ccc' : '#fff'} />
            </TouchableOpacity>

            <View style={styles.counterValueContainer}>
              <Text style={styles.counterValue}>{tempTotalGlasses}</Text>
              <Text style={styles.counterLabel}>glasses</Text>
            </View>

            <TouchableOpacity
              style={[
                styles.counterButton,
                tempTotalGlasses === 24 ? styles.disabledButton : styles.activeButton,
              ]}
              onPress={onGoalIncrease}
              disabled={tempTotalGlasses === 24}>
              <AntDesign name="plus" size={24} color={tempTotalGlasses === 24 ? '#ccc' : '#fff'} />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.waterAmountContainer}>
          <Text style={styles.waterAmountText}>
            {((tempGlassCount * glassSize) / 1000).toFixed(2)} L /{' '}
            {((tempTotalGlasses * glassSize) / 1000).toFixed(2)} L
          </Text>
          <Text style={styles.waterAmountSubtext}>
            ({tempGlassCount * glassSize} ml / {tempTotalGlasses * glassSize} ml)
          </Text>
        </View>

        <TouchableOpacity style={styles.saveButton} onPress={onSave}>
          <Text style={styles.saveButtonText}>Save</Text>
        </TouchableOpacity>
      </View>
    </View>
  </Modal>
);

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: 'white',
    borderRadius: 15,
    padding: 20,
    width: width * 0.85,
    maxWidth: 400,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  modalSection: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#555',
    textAlign: 'center',
    marginBottom: 10,
  },
  counterContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  counterButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  counterValueContainer: {
    alignItems: 'center',
  },
  counterValue: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#333',
  },
  counterLabel: {
    fontSize: 14,
    color: '#666',
  },
  waterAmountContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  waterAmountText: {
    fontSize: 18,
    color: '#555',
  },
  waterAmountSubtext: {
    fontSize: 14,
    color: '#888',
  },
  saveButton: {
    backgroundColor: '#0099ff',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 30,
    alignSelf: 'center',
  },
  saveButtonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
    textAlign: 'center',
  },
  activeButton: {
    backgroundColor: '#0099ff',
  },
  disabledButton: {
    backgroundColor: '#eee',
  },
});
