import React, { useState, useRef, useEffect, useContext } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Animated,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import tw from 'twrnc';
import Colors from '~/constants/colors';
import { sendOtpMessage } from '~/services/whatsappService';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '~/firebase/firebaseConfig';
import { handleFetchClient } from '~/api/admin/fetchClient';
import { AdminContext } from '~/navigation/admin/AdminStack';
import { handleTrainerFetch } from '~/api/admin/fetchTrainer';

interface Props {
  visible: boolean;
  onClose: () => void;
  userId: string;
  initialPhone: string;
  collection: 'Clients' | 'Trainers';
  userName: string;
  onSuccess?: (phone: string) => void;
}

const OtpPhoneUpdateModal: React.FC<Props> = ({
  visible,
  onClose,
  userId,
  initialPhone,
  collection,
  userName,
  onSuccess,
}) => {
  const [phone, setPhone] = useState(initialPhone);
  const [otp, setOtp] = useState('');
  const [generatedOtp, setGeneratedOtp] = useState('');
  const [sending, setSending] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [otpSentTime, setOtpSentTime] = useState<number | null>(null);
  const [timeLeft, setTimeLeft] = useState<number>(120); // 2 minutes in seconds
  const [showOtpInput, setShowOtpInput] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const successScaleAnim = useRef(new Animated.Value(0)).current;
  const successOpacityAnim = useRef(new Animated.Value(0)).current;

  const {fetchData, setClients, setTrainers } = useContext(AdminContext);

  useEffect(() => {
    if (visible) {
      setPhone(initialPhone);
      setShowOtpInput(false);
      setShowSuccessModal(false);
    }
    if (!visible) {
      setOtp('');
      setGeneratedOtp('');
      setSending(false);
      setVerifying(false);
      setError('');
      setSuccess('');
      setOtpSentTime(null);
      setTimeLeft(120);
      setShowOtpInput(false);
      setShowSuccessModal(false);
      if (timerRef.current) clearInterval(timerRef.current);
    }
  }, [visible, initialPhone]);

  useEffect(() => {
    if (otpSentTime && timeLeft > 0) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timerRef.current!);
            setGeneratedOtp(''); // Invalidate OTP after timeout
            setError('OTP expired. Please request a new one.');
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => {
        if (timerRef.current) clearInterval(timerRef.current);
      };
    }
  }, [otpSentTime]);

  const animateSuccess = () => {
    successScaleAnim.setValue(0);
    successOpacityAnim.setValue(0);
    setShowSuccessModal(true);

    Animated.parallel([
      Animated.spring(successScaleAnim, {
        toValue: 1,
        useNativeDriver: true,
        tension: 50,
        friction: 7,
      }),
      Animated.timing(successOpacityAnim, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const sendOtp = async () => {
    if (!phone || phone.length !== 10) {
      setError('Please enter a valid 10-digit phone number');
      return;
    }
    setSending(true);
    setError('');
    setSuccess('');
    const otpValue = Math.floor(100000 + Math.random() * 900000).toString();
    setGeneratedOtp(otpValue);
    setOtpSentTime(Date.now());
    setTimeLeft(120);

    try {
      const result = await sendOtpMessage({
        phone: phone,
        otp: otpValue,
      });

      if (result.success) {
        setSuccess('OTP sent successfully!');
        setShowOtpInput(true);
        setOtp('');
      } else {
        setError('Failed to send OTP. Please try again.');
        setGeneratedOtp('');
      }
    } catch (err) {
      setError('Failed to send OTP. Please try again.');
      setGeneratedOtp('');
    }
    setSending(false);
  };

  const verifyAndSave = async () => {
    if (timeLeft === 0) {
      setError('OTP expired. Please request a new OTP.');
      return;
    }
    if (otp !== generatedOtp) {
      setError('Invalid OTP. Please try again.');
      return;
    }
    setVerifying(true);
    setError('');
    try {
      const userRef = doc(db, collection, userId);
      await updateDoc(userRef, { phone: phone });
      await fetchData(handleFetchClient, setClients);
      await fetchData(handleTrainerFetch, setTrainers);

      setSuccess('Phone number updated successfully!');
      animateSuccess();
      onSuccess && onSuccess(phone);
      setTimeout(() => {
        setShowSuccessModal(false);
        onClose();
      }, 2000);
    } catch (err) {
      setError('Failed to update phone number.');
    }
    setVerifying(false);
  };

  return (
    <>
      <Modal animationType="slide" transparent visible={visible} onRequestClose={onClose}>
        <View style={tw`flex-1 justify-end`}>
          <View style={tw`bg-[#1D1E24] rounded-t-3xl p-6`}>
            <View style={tw`flex-row justify-between items-center mb-6`}>
              <Text style={tw`text-2xl font-bold text-white`}>Update Phone Number</Text>
              <TouchableOpacity onPress={onClose}>
                <Ionicons name="close" size={28} color={Colors.whiteShade} />
              </TouchableOpacity>
            </View>

            <View style={tw`mb-6`}>
              <Text style={tw`text-gray-400 text-base mb-2`}>Enter Phone Number</Text>
              <TextInput
                style={tw`bg-gray-800 text-white text-lg rounded-xl px-4 py-3 mb-2`}
                value={phone}
                onChangeText={(text) => {
                  setPhone(text);
                  if (generatedOtp) {
                    setGeneratedOtp('');
                    setOtp('');
                    setOtpSentTime(null);
                    setError('');
                    setSuccess('');
                    setShowOtpInput(false);
                  }
                }}
                keyboardType="phone-pad"
                maxLength={10}
                editable={!verifying}
                placeholder="Enter 10-digit number"
                placeholderTextColor="#666"
              />
            </View>

            {showOtpInput && (
              <View style={tw`mb-6`}>
                <View style={tw`flex-row justify-between items-center mb-2`}>
                  <Text style={tw`text-gray-400 text-base`}>Enter OTP</Text>
                  <Text style={tw`text-${timeLeft <= 30 ? 'red' : 'yellow'}-500 font-bold`}>
                    {formatTime(timeLeft)}
                  </Text>
                </View>
                <TextInput
                  style={tw`bg-gray-800 text-white text-2xl tracking-widest rounded-xl px-4 py-3 text-center mb-2`}
                  value={otp}
                  onChangeText={setOtp}
                  keyboardType="number-pad"
                  maxLength={6}
                  editable={!!generatedOtp && timeLeft > 0}
                  placeholder="000000"
                  placeholderTextColor="#666"
                />
              </View>
            )}

            {error ? <Text style={tw`text-red-500 text-center mb-4`}>{error}</Text> : null}
            {success ? <Text style={tw`text-green-500 text-center mb-4`}>{success}</Text> : null}

            {!showOtpInput ? (
              <TouchableOpacity
                style={tw`bg-red-500 p-4 rounded-xl`}
                onPress={sendOtp}
                disabled={sending || phone.length !== 10}>
                {sending ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={tw`text-white text-center font-bold text-lg`}>Send OTP</Text>
                )}
              </TouchableOpacity>
            ) : (
              <TouchableOpacity
                style={tw`bg-red-500 p-4 rounded-xl ${!generatedOtp || timeLeft === 0 ? 'opacity-50' : ''}`}
                onPress={verifyAndSave}
                disabled={verifying || !generatedOtp || timeLeft === 0}>
                {verifying ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={tw`text-white text-center font-bold text-lg`}>Verify & Update</Text>
                )}
              </TouchableOpacity>
            )}

            {showOtpInput && (
              <TouchableOpacity
                style={tw`mt-4 p-4 rounded-xl border border-gray-600`}
                onPress={sendOtp}
                disabled={sending}>
                <Text style={tw`text-white text-center font-semibold`}>
                  {sending ? 'Sending...' : 'Resend OTP'}
                </Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </Modal>

      {/* Success Modal */}
      <Modal transparent visible={showSuccessModal} animationType="none">
        <View style={tw`flex-1 justify-center items-center bg-black/50`}>
          <Animated.View
            style={[
              tw`bg-[#1D1E24] rounded-3xl p-8 items-center mx-8`,
              {
                transform: [{ scale: successScaleAnim }],
                opacity: successOpacityAnim,
              },
            ]}>
            <View
              style={tw`w-20 h-20 rounded-full bg-green-500/20 items-center justify-center mb-4`}>
              <Ionicons name="checkmark" size={40} color="#22C55E" />
            </View>
            <Text style={tw`text-white text-xl font-bold text-center mb-2`}>Success!</Text>
            <Text style={tw`text-gray-400 text-center mb-4`}>
              Phone number has been updated successfully
            </Text>
            <Text style={tw`text-green-500 font-bold`}>{phone}</Text>
          </Animated.View>
        </View>
      </Modal>
    </>
  );
};

export default OtpPhoneUpdateModal;
