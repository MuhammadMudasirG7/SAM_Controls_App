
import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  useWindowDimensions
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import * as LocalAuthentication from 'expo-local-authentication';
import * as SecureStore from 'expo-secure-store';

import {
  translations,
  getGlobalLang,
  subscribeLang
} from '../../../i18n';

export default function BiometricSetupScreen({
  biometricType,
  onTurnOn,
  onNotNow,
  employeeId
}) {
  const [currentLang, setCurrentLang] = useState(getGlobalLang());
  const [statusState, setStatusState] = useState('default');

  const { width } = useWindowDimensions();
  const isDesktop = width >= 768;

  const isFaceId = biometricType === 'face_id';

  useEffect(() => {
    const unsubscribe = subscribeLang((newLang) => {
      setCurrentLang(newLang);
    });

    return () => unsubscribe();
  }, []);

  const t = translations[currentLang];
  const isRtl = currentLang === 'ur' || currentLang === 'ar';

  const handleEnrollBiometrics = async () => {
    if (statusState === 'processing' || statusState === 'success') return;

    setStatusState('processing');

    try {
      const hasHardware = await LocalAuthentication.hasHardwareAsync();
      const isEnrolled = await LocalAuthentication.isEnrolledAsync();

      if (!hasHardware || !isEnrolled) {
        alert(
          "🔒 Biometric Hardware Error:\nFingerprint scanner/Face ID is either missing or not set up in your Android phone settings. Please register at least one finger inside Android Settings first."
        );

        setStatusState('default');
        return;
      }

      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: isFaceId
          ? 'Confirm Face ID for SAM Controls'
          : 'Scan your fingerprint sensor to link account',
        disableDeviceFallback: true,
        cancelLabel: 'Cancel Setup'
      });

      if (result.success) {
        const mockSecureToken = `token_${employeeId || 'EMP-10482'}_${Date.now()}`;

        await SecureStore.setItemAsync(
          'user_session_token',
          mockSecureToken
        );

        await SecureStore.setItemAsync(
          'saved_employee_id',
          employeeId || 'EMP-10482'
        );

        await SecureStore.setItemAsync(
          'biometric_enabled_status',
          'true'
        );

        setStatusState('success');

        setTimeout(() => {
          if (onTurnOn) {
            onTurnOn();
          }
        }, 1500);

      } else {
        setStatusState('default');
      }

    } catch (error) {
      setStatusState('default');

      alert("⚠️ Encryption keystore storage failed to initialize.");
    }
  };

  return (
    <View
      style={[
        styles.mainWrapper,
        { direction: isRtl ? 'rtl' : 'ltr' }
      ]}
    >
      <ScrollView
        contentContainerStyle={[
          styles.scrollContainer,
          isDesktop && styles.desktopScrollContainer
        ]}
        showsVerticalScrollIndicator={false}
      >

        <View
          style={[
            styles.contentCard,
            isDesktop && styles.desktopCard
          ]}
        >

          {/* Fingerprint / Face ID Icon */}
          <View style={styles.iconContainer}>
            <View
              style={[
                styles.iconCircle,
                statusState === 'success' && styles.iconCircleSuccess
              ]}
            >
              {statusState === 'processing' && (
                <ActivityIndicator
                  size="large"
                  color="#0B6655"
                />
              )}

              {statusState === 'default' && (
                <Ionicons
                  name={
                    isFaceId
                      ? "scan-outline"
                      : "finger-print-outline"
                  }
                  size={48}
                  color="#0B6655"
                />
              )}

              {statusState === 'success' && (
                <Ionicons
                  name="checkmark-circle"
                  size={64}
                  color="#0B6655"
                  style={styles.checkmarkScaleAnimation}
                />
              )}
            </View>
          </View>

          {/* Heading and Description */}
          <View style={styles.contentSection}>
            <Text
              style={[
                styles.mainTitle,
                {
                  textAlign: isDesktop
                    ? 'center'
                    : isRtl
                      ? 'right'
                      : 'left'
                }
              ]}
            >
              {isFaceId
                ? t.biometricTitleFace
                : t.biometricTitleFinger}
            </Text>

            <Text
              style={[
                styles.descriptionText,
                {
                  textAlign: isDesktop
                    ? 'center'
                    : isRtl
                      ? 'right'
                      : 'left'
                }
              ]}
            >
              {isFaceId
                ? t.biometricDescFace
                : t.biometricDescFinger}
            </Text>
          </View>

          {/* Action Buttons */}
          <View
            style={[
              styles.buttonContainer,
              isDesktop && styles.desktopButtonContainer
            ]}
          >
            <TouchableOpacity
              style={[
                styles.primaryButton,
                statusState === 'processing' && styles.disabledButton,
                statusState === 'success' && styles.successButtonColor
              ]}
              onPress={handleEnrollBiometrics}
              disabled={
                statusState === 'processing' ||
                statusState === 'success'
              }
            >
              <Text style={styles.primaryButtonText}>
                {statusState === 'processing' && t.waitingForSensor}
                {statusState === 'success' && t.activated}
                {statusState === 'default' && t.turnOn}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.secondaryButton}
              onPress={onNotNow}
              disabled={
                statusState === 'processing' ||
                statusState === 'success'
              }
            >
              <Text style={styles.secondaryButtonText}>
                {t.notNow}
              </Text>
            </TouchableOpacity>
          </View>

        </View>

      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({

  mainWrapper: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },

  scrollContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingBottom: 40,
  },

  desktopScrollContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 40,
  },

  contentCard: {
    width: '100%',
  },

  desktopCard: {
    maxWidth: 680,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    paddingHorizontal: 40,
    paddingTop: 48,
    paddingBottom: 40,
    borderWidth: 1,
    borderColor: '#E4E7EC',

    shadowColor: '#000000',
    shadowOffset: {
      width: 0,
      height: 5,
    },
    shadowOpacity: 0.06,
    shadowRadius: 16,
    elevation: 3,
  },

  iconContainer: {
    alignItems: 'center',
    marginBottom: 32,
  },

  iconCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#E6F4F1',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#D0D5DD',
  },

  iconCircleSuccess: {
    backgroundColor: '#E6F4F1',
    borderColor: '#0B6655',
    borderWidth: 2,
  },

  checkmarkScaleAnimation: {
    transform: [{ scale: 1.1 }],
  },

  contentSection: {
    alignItems: 'center',
    paddingHorizontal: 32,
    marginBottom: 48,
  },

  mainTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#101828',
    textAlign: 'center',
    marginBottom: 16,
  },

  descriptionText: {
    fontSize: 14,
    color: '#475467',
    textAlign: 'center',
    lineHeight: 22,
  },

  buttonContainer: {
    paddingHorizontal: 24,
  },

  desktopButtonContainer: {
    width: '100%',
    maxWidth: 440,
    alignSelf: 'center',
    paddingHorizontal: 0,
  },

  primaryButton: {
    backgroundColor: '#0B6655',
    borderRadius: 10,
    height: 48,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },

  disabledButton: {
    backgroundColor: '#A3C7C1',
  },

  successButtonColor: {
    backgroundColor: '#0B6655',
  },

  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },

  secondaryButton: {
    backgroundColor: '#FFFFFF',
    borderColor: '#D0D5DD',
    borderWidth: 1,
    borderRadius: 10,
    height: 48,
    justifyContent: 'center',
    alignItems: 'center',
  },

  secondaryButtonText: {
    color: '#344054',
    fontSize: 16,
    fontWeight: '600',
  },

});
