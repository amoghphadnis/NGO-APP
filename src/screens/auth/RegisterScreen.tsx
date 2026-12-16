import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Image,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

import { registrationApi } from '@/api/auth/registrationApi';
import AppFooter from '@/components/common/AppFooter';
import ModalSelectField from '@/components/common/ModalSelectField';
import VPInputField from '@/components/common/VPInputField';
import { colors } from '@/theme/colors';
import { platform } from '@/theme/platform';
import { spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';
import { radius } from '@/theme/radius';
import {
  getRegistrationValidationErrors,
  RegistrationFieldName,
} from '@/utils/registrationValidation';
import { getRegistrationRoleOptions, isDistrictScopedRole } from '@/utils/roleUtils';
import { withInterFontStyles } from '@/theme/interFont';

const ROLE_OPTIONS = getRegistrationRoleOptions();

const DISTRICTS = [
  { label: 'Dharwad', value: 1 },
  { label: 'Gadag', value: 2 },
  { label: 'Belagavi', value: 3 },
  { label: 'Koppal', value: 4 },
  { label: 'Bagalkot', value: 5 },
  { label: 'Vijaypura', value: 6 },
  { label: 'Uttarakannada', value: 7 },
  { label: 'Shimogga', value: 8 },
  { label: 'Davangere', value: 9 },
  { label: 'Haveri', value: 10 },
];

export default function RegisterScreen() {
  const router = useRouter();

  const [role, setRole] = useState('');
  const [districtID, setDistrictID] = useState<number | undefined>(undefined);
  const [taluk, setTaluk] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [mobile, setMobile] = useState('');
  const [address, setAddress] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);

  const [isLoading, setIsLoading] = useState(false);
  const [registered, setRegistered] = useState(false);
  const [countdown, setCountdown] = useState(3);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    if (!registered) return;
    const interval = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    const redirect = setTimeout(() => {
      router.dismissTo('/login' as any);
    }, 3000);
    return () => {
      clearInterval(interval);
      clearTimeout(redirect);
    };
  }, [registered]);

  const [touched, setTouched] = useState<Partial<Record<RegistrationFieldName, boolean>>>({});
  const [submitted, setSubmitted] = useState(false);

  const showDistrict = isDistrictScopedRole(role);
  const showTaluk = role === 'Volunteer';

  const validationErrors = getRegistrationValidationErrors({
    role,
    districtID,
    name,
    email,
    password,
    mobile,
    termsAccepted,
  });
  const isFormValid = termsAccepted && Object.keys(validationErrors).length === 0;
  const isCreateDisabled = isLoading || !isFormValid;

  const markTouched = (field: RegistrationFieldName) => {
    setTouched((prev) => (prev[field] ? prev : { ...prev, [field]: true }));
  };

  const getFieldError = (field: RegistrationFieldName): string | undefined => {
    if (!submitted && !touched[field]) return undefined;
    return validationErrors[field];
  };

  const handleRegister = async () => {
    setErrorMessage('');
    setSubmitted(true);
    if (!isFormValid) return;

    setIsLoading(true);
    try {
      const payload: any = {
        Role: role,
        Name: name.trim(),
        Email: email.trim(),
        Password: password,
        Mobile: mobile.trim(),
        Address: address.trim(),
      };
      if (showDistrict && districtID) {
        payload.DistrictID = districtID;
        if (showTaluk && taluk.trim()) {
          payload.Taluk = taluk.trim();
        }
      }

      const response = await registrationApi.register(payload);
      if (response.Success) {
        setRegistered(true);
      } else {
        setErrorMessage(response.Message || 'Registration failed. Please try again.');
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Registration failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  // Full-screen success page
  if (registered) {
    return (
      <View style={styles.successScreen}>
        <StatusBar style="light" />
        <View style={styles.successIconWrap}>
          <Ionicons name="checkmark-circle" size={88} color="#FFFFFF" />
        </View>
        <Text style={styles.successTitle}>Registration Successful!</Text>
        <Text style={styles.successBody}>
          Your account has been created.{'\n'}Welcome to Vidya Poshak.
        </Text>
        <View style={styles.countdownBadge}>
          <Text style={styles.countdownText}>
            Redirecting to Login in{' '}
            <Text style={styles.countdownNumber}>{countdown}s</Text>
          </Text>
        </View>
        <TouchableOpacity
          style={styles.goLoginButton}
          onPress={() => router.dismissTo('/login' as any)}
          activeOpacity={0.8}
        >
          <Text style={styles.goLoginText}>Go to Login now</Text>
          <Ionicons name="arrow-forward" size={18} color={colors.primary} />
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <StatusBar style="light" />
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Hero Header */}
        <View style={styles.hero}>
          <View style={styles.logoCircle}>
            <Image
              source={require('@/assets/Logo.png')}
              style={styles.logo}
              resizeMode="contain"
            />
          </View>
          <Text style={styles.orgName}>VIDYA POSHAK</Text>
        </View>

        {/* Form Card */}
        <View style={styles.formCard}>
          <View style={styles.formInner}>
            <Text style={styles.formTitle}>Register</Text>
            <Text style={styles.formSubtitle}>Fill in your details to get started</Text>

          {/* Error Banner */}
          {errorMessage ? (
            <View style={styles.errorBanner}>
              <Ionicons name="alert-circle" size={20} color={colors.error} />
              <Text style={styles.errorText}>{errorMessage}</Text>
            </View>
          ) : null}

          {/* Role */}
          <ModalSelectField
            label="Role"
            placeholder="Select your role"
            value={role}
            options={ROLE_OPTIONS}
            onChange={(val) => {
              setRole(val);
              setDistrictID(undefined);
              setTaluk('');
              setTouched((prev) => ({ ...prev, role: true, districtID: false }));
            }}
            error={getFieldError('role')}
            required
            modalTitle="Select Role"
          />

          {/* District (conditional) */}
          {showDistrict && (
            <ModalSelectField
              label="District"
              placeholder="Select your district"
              value={districtID}
              options={DISTRICTS}
              onChange={(val) => {
                setDistrictID(val);
                markTouched('districtID');
              }}
              error={getFieldError('districtID')}
              required
              modalTitle="Select District"
            />
          )}

          {/* Taluk (conditional — Volunteer only, matching web) */}
          {showTaluk && (
            <VPInputField
              label="Taluk"
              value={taluk}
              onChangeText={setTaluk}
              placeholder="Enter taluk"
              leftIcon={<Ionicons name="location-outline" size={18} color={colors.textSecondary} />}
            />
          )}

          {/* Name */}
          <VPInputField
            label="Full Name"
            value={name}
            onChangeText={setName}
            onBlur={() => markTouched('name')}
            placeholder="Enter your full name"
            leftIcon={<Ionicons name="person-outline" size={18} color={colors.textSecondary} />}
            error={getFieldError('name')}
            required
          />

          {/* Email */}
          <VPInputField
            label="Email Address"
            value={email}
            onChangeText={setEmail}
            onBlur={() => markTouched('email')}
            placeholder="Enter your email"
            keyboardType="email-address"
            autoCapitalize="none"
            leftIcon={<Ionicons name="mail-outline" size={18} color={colors.textSecondary} />}
            error={getFieldError('email')}
            required
          />

          {/* Password */}
          <VPInputField
            label="Password"
            value={password}
            onChangeText={setPassword}
            onBlur={() => markTouched('password')}
            placeholder="Password (min 6 chars)"
            secureTextEntry={!showPassword}
            leftIcon={<Ionicons name="lock-closed-outline" size={18} color={colors.textSecondary} />}
            rightIcon={
              <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                <Ionicons
                  name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                  size={18}
                  color={colors.textSecondary}
                />
              </TouchableOpacity>
            }
            error={getFieldError('password')}
            required
          />

          {/* Mobile */}
          <VPInputField
            label="Mobile Number"
            value={mobile}
            onChangeText={setMobile}
            onBlur={() => markTouched('mobile')}
            placeholder="10-digit mobile number"
            keyboardType="phone-pad"
            maxLength={10}
            leftIcon={<Ionicons name="call-outline" size={18} color={colors.textSecondary} />}
            error={getFieldError('mobile')}
            required
          />

          {/* Address */}
          <VPInputField
            label="Address"
            value={address}
            onChangeText={setAddress}
            placeholder="Enter your address (optional)"
            leftIcon={<Ionicons name="home-outline" size={18} color={colors.textSecondary} />}
          />

          {/* Terms & Conditions Checkbox */}
          <TouchableOpacity
            style={styles.termsCheckboxRow}
            onPress={() => {
              const next = !termsAccepted;
              setTermsAccepted(next);
              if (next && Object.keys(validationErrors).length > 0) {
                setSubmitted(true);
              }
            }}
            activeOpacity={0.8}
          >
            <View style={[styles.checkbox, termsAccepted && styles.checkboxChecked]}>
              {termsAccepted && (
                <Ionicons name="checkmark" size={18} color="#FFFFFF" />
              )}
            </View>
            <Text style={styles.termsCheckboxText}>
              I accept the{' '}
              <Text
                style={styles.termsLink}
                onPress={() => router.push('/legal/terms' as any)}
              >
                Terms & Conditions
              </Text>
            </Text>
          </TouchableOpacity>

          {/* Register Button */}
          <TouchableOpacity
            style={[styles.registerButton, isCreateDisabled && styles.buttonDisabled]}
            onPress={handleRegister}
            activeOpacity={0.8}
            disabled={isCreateDisabled}
          >
            {isLoading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <>
                <Ionicons
                  name="person-add-outline"
                  size={platform.button.lg.iconSize}
                  color="#FFFFFF"
                  style={styles.btnIcon}
                />
                <Text style={styles.registerButtonText}>Create Account</Text>
              </>
            )}
          </TouchableOpacity>

          {/* Divider */}
          <View style={styles.dividerRow}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>Already have an account?</Text>
            <View style={styles.dividerLine} />
          </View>

          {/* Secondary Login Button */}
          <TouchableOpacity
            style={styles.loginButton}
            onPress={() => router.dismissTo('/login' as any)}
            activeOpacity={0.8}
          >
            <Ionicons
              name="log-in-outline"
              size={platform.button.md.iconSize}
              color={colors.primary}
              style={styles.btnIcon}
            />
            <Text style={styles.loginButtonText}>Login</Text>
          </TouchableOpacity>
          </View>
          <View style={styles.footerWrap}>
            <AppFooter compact />
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create(
  withInterFontStyles({
  container: {
    flex: 1,
    backgroundColor: colors.primary,
  },
  scrollContent: {
    flexGrow: 1,
  },

  // Hero header
  hero: {
    backgroundColor: colors.primary,
    alignItems: 'center',
    paddingTop: Platform.OS === 'ios' ? 48 : 32,
    paddingBottom: 20,
    paddingHorizontal: spacing.lg,
  },
  logoCircle: {
    width: 72,
    height: 72,
    borderRadius: radius.md,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 4,
  },
  logo: {
    width: 62,
    height: 62,
  },
  orgName: {
    marginTop: spacing.sm,
    fontSize: typography.caption,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: 1.8,
  },
  heroSubtitle: {
    fontSize: typography.body,
    color: 'rgba(255,255,255,0.75)',
    fontWeight: '400',
  },

  // Form card that covers hero with rounded top
  formCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: radius.md,
    borderTopRightRadius: radius.md,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: 0,
    minHeight: 200,
    justifyContent: 'space-between',
  },
  footerWrap: {
    marginHorizontal: -spacing.lg,
    marginTop: spacing.lg,
  },
  formInner: {
    width: '100%',
    maxWidth: 440,
    alignSelf: 'center',
  },
  formTitle: {
    fontSize: platform.normalize.fontSize.h1,
    lineHeight: platform.normalize.lineHeight.h1,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 4,
  },
  formSubtitle: {
    fontSize: platform.normalize.fontSize.caption,
    lineHeight: platform.normalize.lineHeight.caption,
    color: colors.textSecondary,
    marginBottom: spacing.md,
  },

  // Banners
  successBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0FDF4',
    borderWidth: 1,
    borderColor: '#BBF7D0',
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.md,
    gap: spacing.sm,
  },
  successText: {
    flex: 1,
    fontSize: typography.caption,
    color: colors.success,
    fontWeight: '500',
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.md,
    gap: spacing.sm,
  },
  errorText: {
    flex: 1,
    fontSize: typography.caption,
    color: colors.error,
    fontWeight: '500',
  },

  // CTA button
  registerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
    minHeight: platform.button.lg.minHeight,
    paddingHorizontal: platform.button.lg.paddingHorizontal,
    paddingVertical: 0,
    borderRadius: platform.button.lg.borderRadius,
  },
  buttonDisabled: {
    opacity: 0.65,
    ...platform.button.disabledFlat,
  },
  btnIcon: {
    marginRight: spacing.sm,
  },

  // Terms checkbox
  termsCheckboxRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginTop: 0,
    marginBottom: spacing.md,
    gap: spacing.sm,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: radius.xs,
    borderWidth: 2,
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  checkboxChecked: {
    backgroundColor: colors.primary,
  },
  termsCheckboxText: {
    flex: 1,
    fontSize: typography.caption,
    color: colors.textSecondary,
    flexWrap: 'wrap',
    lineHeight: 20,
  },
  registerButtonText: {
    color: '#FFFFFF',
    fontSize: platform.button.lg.fontSize,
    lineHeight: platform.button.lg.lineHeight,
    fontWeight: platform.button.lg.fontWeight,
    letterSpacing: 0.3,
  },

  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: spacing.md,
    gap: spacing.sm,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: colors.border,
  },
  dividerText: {
    fontSize: typography.caption,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  loginButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#EEF2FF',
    borderWidth: 1.5,
    borderColor: colors.primary,
    minHeight: platform.button.md.minHeight,
    paddingHorizontal: platform.button.md.paddingHorizontal,
    paddingVertical: 0,
    borderRadius: platform.button.md.borderRadius,
  },
  loginButtonText: {
    color: colors.primary,
    fontSize: platform.button.md.fontSize,
    lineHeight: platform.button.md.lineHeight,
    fontWeight: platform.button.md.fontWeight,
  },

  footer: {
    marginTop: spacing.xs,
    fontSize: typography.small,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  termsText: {
    marginTop: spacing.lg,
    fontSize: typography.small,
    color: colors.textSecondary,
    textAlign: 'center',
    flexWrap: 'wrap',
  },
  termsLink: {
    color: colors.primary,
    fontWeight: '500',
  },

  // Success screen
  successScreen: {
    flex: 1,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
  },
  successIconWrap: {
    width: 140,
    height: 140,
    borderRadius: radius.md,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xl,
  },
  successTitle: {
    fontSize: typography.display,
    fontWeight: '800',
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: spacing.md,
  },
  successBody: {
    fontSize: typography.body,
    color: 'rgba(255,255,255,0.8)',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: spacing.xl,
  },
  countdownBadge: {
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: radius.sm,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.xl,
  },
  countdownText: {
    fontSize: typography.body,
    color: 'rgba(255,255,255,0.85)',
    fontWeight: '500',
  },
  countdownNumber: {
    fontSize: typography.h3,
    color: '#FFFFFF',
    fontWeight: '800',
  },
  goLoginButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    minHeight: platform.button.lg.minHeight,
    paddingVertical: 0,
    paddingHorizontal: platform.button.lg.paddingHorizontal,
    borderRadius: platform.button.lg.borderRadius,
    gap: spacing.sm,
  },
  goLoginText: {
    fontSize: platform.button.lg.fontSize,
    lineHeight: platform.button.lg.lineHeight,
    fontWeight: platform.button.lg.fontWeight,
    color: colors.primary,
  },
}));
