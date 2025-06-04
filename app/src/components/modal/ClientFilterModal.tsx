import { View, Text, Modal, Pressable } from 'react-native'
import React from 'react'
import { ClientFilterModalProps } from '~/types/FeesType'


const ClientFilterModal: React.FC<ClientFilterModalProps> = ({
    visible,
    onClose,
    selectedTrainer,
    setSelectedTrainer,
    selectedPlan,
    setSelectedPlan,
    trainerNames,
    PLAN_TYPES
}) => {
    return (
        <Modal
            visible={visible}
            transparent
            animationType="fade"
            onRequestClose={onClose}
        >
            <Pressable style={{
                flex: 1,
                backgroundColor: 'rgba(0,0,0,0.7)',
                justifyContent: 'center',
                alignItems: 'center'
            }}
            onPress={onClose}>
                <View style={{
                    backgroundColor: '#24262B',
                    padding: 24,
                    borderRadius: 16,
                    width: '85%',
                    alignItems: 'center'
                }}>
                    <Text style={{ color: '#fff', fontSize: 18, fontWeight: 'bold', marginBottom: 12 }}>Filter Clients</Text>
                    {/* Trainer Filter */}
                    <Text style={{ color: '#fff', fontSize: 15, marginBottom: 6 }}>By Trainer</Text>
                    <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginBottom: 12 }}>
                        <Pressable
                            onPress={() => setSelectedTrainer(null)}
                            style={{
                                backgroundColor: selectedTrainer === null ? '#FD5555' : '#393C43',
                                paddingVertical: 6,
                                paddingHorizontal: 14,
                                borderRadius: 16,
                                margin: 4,
                            }}>
                            <Text style={{ color: '#fff' }}>All</Text>
                        </Pressable>
                        {trainerNames.map((name) => (
                            <Pressable
                                key={name}
                                onPress={() => setSelectedTrainer(name)}
                                style={{
                                    backgroundColor: selectedTrainer === name ? '#FD5555' : '#393C43',
                                    paddingVertical: 6,
                                    paddingHorizontal: 14,
                                    borderRadius: 16,
                                    margin: 4,
                                }}>
                                <Text style={{ color: '#fff' }}>{name}</Text>
                            </Pressable>
                        ))}
                    </View>
                    {/* Plan Filter */}
                    <Text style={{ color: '#fff', fontSize: 15, marginBottom: 6 }}>By Plan</Text>
                    <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginBottom: 12 }}>
                        <Pressable
                            onPress={() => setSelectedPlan(null)}
                            style={{
                                backgroundColor: selectedPlan === null ? '#FD5555' : '#393C43',
                                paddingVertical: 6,
                                paddingHorizontal: 14,
                                borderRadius: 16,
                                margin: 4,
                            }}>
                            <Text style={{ color: '#fff' }}>All</Text>
                        </Pressable>
                        {PLAN_TYPES.map((plan) => (
                            <Pressable
                                key={plan}
                                onPress={() => setSelectedPlan(plan)}
                                style={{
                                    backgroundColor: selectedPlan === plan ? '#FD5555' : '#393C43',
                                    paddingVertical: 6,
                                    paddingHorizontal: 14,
                                    borderRadius: 16,
                                    margin: 4,
                                }}>
                                <Text style={{ color: '#fff', textTransform: 'capitalize' }}>{plan}</Text>
                            </Pressable>
                        ))}
                    </View>
                    <Pressable
                        style={{
                            backgroundColor: '#FD5555',
                            paddingVertical: 10,
                            paddingHorizontal: 24,
                            borderRadius: 8,
                            marginTop: 8,
                        }}
                        onPress={onClose}
                    >
                        <Text style={{ color: '#fff', fontWeight: 'bold' }}>Apply</Text>
                    </Pressable>
                </View>
            </Pressable>
        </Modal>
    )
}

export default ClientFilterModal