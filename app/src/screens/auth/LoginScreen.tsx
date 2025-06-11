import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useContext, useState } from 'react';
import { ActivityIndicator, Image, Pressable, Text, TextInput } from 'react-native';
import { LoginStackParamList } from '~/navigation/auth/LoginStack';
import CustomModal from '../../components/CustomModal';
import { AuthContext } from '../../context/AuthContext';

const LoginScreen: React.FC = () => {
  const { login, resetPassword } = useContext(AuthContext);
  const [id, setId] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [modalMessage, setModalMessage] = useState('');

  const navigation = useNavigation<StackNavigationProp<LoginStackParamList>>();

  const { adminLogin } = useContext(AuthContext);
  const handleLogin = async () => {
    setLoading(true);
    try {
      if (id.toLowerCase() === 'admin') {
        await adminLogin(password);
      } else {
        await login(id, password);
      }
      setModalMessage('Login successful');
      setModalVisible(true);
    } catch (error: any) {
      setModalMessage(error?.message || 'Invalid phone or password');
      setModalVisible(true);
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordReset = async () => {
    if (!id) {
      setModalMessage('Please enter your phone to reset your password');
      setModalVisible(true);
      return;
    }
    try {
      await resetPassword(id);
      setModalMessage('Password reset link sent to your email');
      setModalVisible(true);
    } catch (error: any) {
      setModalMessage(error.message || 'Failed to send password reset email');
      setModalVisible(true);
    }
  };

  return (
    <LinearGradient
      colors={['#fd5555', '#000000']}
      start={{ x: 0.6, y: -0.4 }}
      end={{ x: -0.2, y: 0.3 }}
      className="flex-1 items-center justify-center px-5">
      <Image
        source={require('~/constants/images/logo.png')}
        style={{
          width: 250,
          height: 250,
          resizeMode: 'contain',
          marginBottom: 30,
        }}
      />

      <TextInput
        className="text-semibold mb-4 w-full rounded-2xl bg-gray-90 p-4 py-6 text-white"
        placeholder="Phone"
        placeholderTextColor="#aaa"
        value={id}
        onChangeText={setId}
      />

      <TextInput
        className="text-semibold mb-4 w-full rounded-2xl bg-gray-90 p-4 py-6 text-white"
        placeholder="Password"
        placeholderTextColor="#aaa"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />

      <Pressable
        className="mb-4 w-full items-center rounded-2xl bg-red-500 p-4 py-6"
        onPress={handleLogin}
        disabled={loading}>
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text className="font-bold text-white">login</Text>
        )}
      </Pressable>

      {/* <Pressable
        className="mb-4 w-full items-center rounded-lg border border-red-700 p-4"
        onPress={() => {
          navigation.navigate('AdminLogin');
        }}
        disabled={loading}>
        <Text className="font-bold text-red-700">Login as admin</Text>
      </Pressable> */}

      <Pressable onPress={handlePasswordReset}>
        <Text className="font-semibold text-btn_red">Forgot Password?</Text>
      </Pressable>

      <CustomModal
        visible={modalVisible}
        message={modalMessage}
        onClose={() => setModalVisible(false)}
      />
    </LinearGradient>
  );
};

export default LoginScreen;
