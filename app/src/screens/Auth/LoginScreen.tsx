import React, {useState, useContext} from 'react';
import {View, TextInput, Button, Text} from 'react-native';
import {AuthContext} from '../../context/AuthContext';

const LoginScreen = () => {
  const [username, setUsername] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const {login} = useContext(AuthContext);

  const handleLogin = async () => {
    // For demo purposes, assume login is successful.
    // Determine role based on username (this is just an example).
    const fakeToken = 'abc123';
    const userRole =
      username.toLowerCase() === 'admin'
        ? 'admin'
        : username.toLowerCase() === 'trainer'
        ? 'trainer'
        : 'client';
    await login(fakeToken, userRole);
  };

  return (
    <View className="flex-1 items-center justify-center bg-gray-100">
      <Text className="text-2xl font-bold mb-4">Login</Text>
      <TextInput
        className="w-3/4 p-2 border border-gray-300 rounded mb-4"
        placeholder="Username"
        value={username}
        onChangeText={setUsername}
      />
      <TextInput
        className="w-3/4 p-2 border border-gray-300 rounded mb-4"
        placeholder="Password"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />
      <Button title="Login" onPress={handleLogin} />
    </View>
  );
};

export default LoginScreen;
