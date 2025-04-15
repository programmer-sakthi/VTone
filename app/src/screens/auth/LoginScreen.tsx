import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import React, { useContext, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, Text, TextInput, View } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { LoginStackParamList } from '~/navigation/auth/LoginStack';
import { AuthContext } from '../../context/AuthContext';

const LoginScreen: React.FC = () => {
  const { login, resetPassword } = useContext(AuthContext);
  const [id, setId] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const navigation = useNavigation<StackNavigationProp<LoginStackParamList>>();

  const handleLogin = async () => {
    setLoading(true);
    try {
      await login(id, password);
      console.log('Login successful');
      Alert.alert('Success', 'Login successful');
    } catch (error: any) {
      console.log('Login error:', error?.message);
      Alert.alert('Login Failed', error?.message || 'Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordReset = async () => {
    if (!id) {
      Alert.alert('Error', 'Please enter your id to reset your password');
      return;
    }
    try {
      await resetPassword(id);
      Alert.alert('Success', 'Password reset link sent to your email');
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to send password reset email');
    }
  };

  return (
    <View className="flex-1 items-center justify-center bg-body_bg p-5">
      {/* Gym Logo SVG */}
      <Svg height="150" width="150" viewBox="0 0 24 24" fill="none" className="mb-5">
        <Circle cx="12" cy="12" r="10" stroke="#FD5555" strokeWidth="2" />
        <Rect x="9" y="6" width="6" height="12" fill="#FD5555" />
        <Path
          d="M6 12h12"
          stroke="#FD5555"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </Svg>

      {/* Title */}
      <Text className="mb-5 text-3xl font-bold text-white">Welcome to Vtone</Text>

      {/* Email Input */}
      <TextInput
        className="mb-4 w-full rounded-lg bg-header_bg p-4 text-white"
        placeholder="Email"
        placeholderTextColor="#aaa"
        value={id}
        onChangeText={setId}
      />

      {/* Password Input */}
      <TextInput
        className="mb-4 w-full rounded-lg bg-header_bg p-4 text-white"
        placeholder="Password"
        placeholderTextColor="#aaa"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />

      {/* Login Button */}
      <Pressable
        className="mb-4 w-full items-center rounded-lg bg-btn_red p-4"
        onPress={handleLogin}
        disabled={loading}>
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text className="font-bold text-white">Login</Text>
        )}
      </Pressable>
      <Pressable
        className="mb-4 w-full items-center rounded-lg border border-red-700 p-4"
        onPress={() => {
          navigation.navigate('AdminLogin');
        }}
        disabled={loading}>
        <Text className="font-bold text-red-700">Login as admin</Text>
      </Pressable>

      {/* Forgot Password Button */}
      <Pressable onPress={handlePasswordReset}>
        <Text className="font-semibold text-btn_red">Forgot Password?</Text>
      </Pressable>
    </View>
  );
};

export default LoginScreen;
