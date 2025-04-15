import React, { useState, useContext } from 'react';
import { View, Text, TextInput, Pressable, Alert, ActivityIndicator } from 'react-native';
import { AuthContext } from '../../context/AuthContext'; // Import AuthContext
import Svg, { Path, Circle, Rect } from 'react-native-svg'; // For gym logo SVG

const LoginScreen: React.FC = () => {
  const { login, resetPassword } = useContext(AuthContext); // Use login and resetPassword from AuthContext
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    setLoading(true);
    try {
      await login(email, password);
      Alert.alert('Success', 'Login successful');
    } catch (error: any) {
      Alert.alert('Login Failed', error.message || 'Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordReset = async () => {
    if (!email) {
      Alert.alert('Error', 'Please enter your email to reset your password');
      return;
    }
    try {
      await resetPassword(email);
      Alert.alert('Success', 'Password reset link sent to your email');
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to send password reset email');
    }
  };

  return (
    <View className="flex-1 bg-body_bg p-5 justify-center items-center">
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
      <Text className="text-white text-3xl font-bold mb-5">Welcome to Vtone</Text>

      {/* Email Input */}
      <TextInput
        className="w-full bg-header_bg text-white p-4 rounded-lg mb-4"
        placeholder="Email"
        placeholderTextColor="#aaa"
        value={email}
        onChangeText={setEmail}
      />

      {/* Password Input */}
      <TextInput
        className="w-full bg-header_bg text-white p-4 rounded-lg mb-4"
        placeholder="Password"
        placeholderTextColor="#aaa"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />

      {/* Login Button */}
      <Pressable
        className="w-full bg-btn_red p-4 rounded-lg items-center mb-4"
        onPress={handleLogin}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text className="text-white font-bold">Login</Text>
        )}
      </Pressable>

      {/* Forgot Password Button */}
      <Pressable onPress={handlePasswordReset}>
        <Text className="text-btn_red font-semibold">Forgot Password?</Text>
      </Pressable>
    </View>
  );
};

export default LoginScreen;