import React, { useState } from 'react';
import { View, Text } from 'react-native';
import RNPickerSelect from 'react-native-picker-select';

const SelectInput = ({
  selectedValue,
  onChange,
  data,
}: {
  selectedValue: string;
  onChange: (value: string) => void;
  data: { label: string; value: string }[];
}) => {

  return (
    <View className="flex-1 rounded-3xl">
      <RNPickerSelect
        onValueChange={(value) => onChange(value)}
        value={selectedValue}
        placeholder={{ label: 'Select an option...', value: null }}
        items={data}
        style={{
          inputIOS: {
            padding: 16,
            borderRadius: 24,
            backgroundColor: '#1f2937',
            height: 56,
            color: 'white',
            fontSize: 16,
            fontWeight: '600',
          },
          inputAndroid: {
            padding: 16,
            height: 56,
            borderRadius: 24,
            backgroundColor: '#1f2937',
            color: 'white',
            fontSize: 16,
            fontWeight: '600',
          },
          viewContainer: {
            borderRadius: 20,
            backgroundColor: '#1f2937',
            overflow: 'hidden',
          },
        }}
      />
    </View>
  );
};

export default SelectInput;
