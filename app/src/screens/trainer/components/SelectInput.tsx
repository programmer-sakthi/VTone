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
        placeholder={{ label: 'Select an option...', value: null  }}
        items={data}
        style={{
          inputIOS: {
            
            height:50,
            
            backgroundColor: '#272a2e',
            color: 'white',
            fontSize: 16,
            fontWeight: '600',
          },
          inputAndroid: {
            
            
            height:50,
            
            backgroundColor: '#272a2e',
            color: 'white',
            fontSize: 16,
            fontWeight: '600',
          },
          viewContainer: {
            borderRadius: 16,
            backgroundColor: '#272a2e',
            overflow: 'hidden',
          },
        }}
      />
    </View>
  );
};

export default SelectInput;
