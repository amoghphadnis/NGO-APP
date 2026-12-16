import AppFooter from '@/components/common/AppFooter';
import VPInputField from '@/components/common/VPInputField';
import { useAuthStore } from '@/store/useAuthStore';
import { colors } from '@/theme/colors';
import { platform } from '@/theme/platform';
import { spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';
import { radius } from '@/theme/radius';
import { navigateToDashboard } from '@/utils/navigateToDashboard';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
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
import { withInterFontStyles } from '@/theme/interFont';

export default function LoginScreen() {
  const login = useAuthStore((state) => state.login);
  const authError = useAuthStore((state) => state.error);
  const isLoading = useAuthStore((state) => state.isLoading);
  const clearError = useAuthStore((state) => state.clearError);
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');

  const handleLogin = async () => {
    // Reset errors
    setEmailError('');
    setPasswordError('');
    clearError();

    // Basic validation
    let hasError = false;
    if (!email.trim()) {
      setEmailError('Email is required');
      hasError = true;
    }
    if (!password.trim()) {
      setPasswordError('Password is required');
      hasError = true;
    }

    if (hasError) {
      return;
    }

    // Call login API
    const success = await login({ Email: email, Password: password });

    if (success) {
      const currentUser = useAuthStore.getState().user;
      navigateToDashboard(currentUser?.Role, 'replace');
    }
  };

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
        {/* Compact Brand Hero */}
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

        {/* Main Form Sheet */}
        <View style={styles.formSheet}>
          <View style={styles.formInner}>
            <Text style={styles.title}>Login</Text>
            <Text style={styles.subtitle}>
              Sign in to your Vidya Poshak account
            </Text>

            {/* Error Banner */}
            {authError ? (
              <View style={styles.errorBanner}>
                <View style={styles.errorIconContainer}>
                  <Ionicons name="alert-circle" size={20} color="#FFFFFF" />
                </View>
                <View style={styles.errorTextContainer}>
                  <Text style={styles.errorTitle}>Login Failed</Text>
                  <Text style={styles.errorMessage}>{authError}</Text>
                </View>
              </View>
            ) : null}

            {/* Email Field */}
            <VPInputField
              label="Email Address"
              value={email}
              onChangeText={(text) => {
                setEmail(text);
                setEmailError('');
              }}
              placeholder="Enter your email"
              keyboardType="email-address"
              autoCapitalize="none"
              leftIcon={<Ionicons name="mail-outline" size={18} color={colors.textSecondary} />}
              error={emailError}
              required
            />

            {/* Password Field */}
            <VPInputField
              label="Password"
              value={password}
              onChangeText={(text) => {
                setPassword(text);
                setPasswordError('');
              }}
              placeholder="Enter password"
              secureTextEntry={!showPassword}
              leftIcon={<Ionicons name="lock-closed-outline" size={18} color={colors.textSecondary} />}
              rightIcon={
                <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                  <Ionicons
                    name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                    size={18}
                    color={passwordError ? colors.error : colors.textSecondary}
                  />
                </TouchableOpacity>
              }
              error={passwordError}
              required
            />

            {/* Forgot Password */}
            <TouchableOpacity
              style={styles.forgotPasswordContainer}
              onPress={() => router.push('/forgot-password' as any)}
              hitSlop={{ top: 6, bottom: 6, left: 8, right: 8 }}
            >
              <Text style={styles.forgotPasswordText}>Forgot Password?</Text>
            </TouchableOpacity>

            {/* Login CTA */}
            <TouchableOpacity
              style={[styles.loginButton, isLoading && styles.loginButtonDisabled]}
              onPress={handleLogin}
              activeOpacity={0.8}
              disabled={isLoading}
            >
              {isLoading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <>
                  <Ionicons
                    name="arrow-forward"
                    size={platform.button.lg.iconSize}
                    color="#FFFFFF"
                    style={styles.loginIcon}
                  />
                  <Text style={styles.loginButtonText}>Login</Text>
                </>
              )}
            </TouchableOpacity>

            {/* Divider */}
            <View style={styles.dividerRow}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>New to Vidya Poshak?</Text>
              <View style={styles.dividerLine} />
            </View>

            {/* Prominent Registration Button */}
            <TouchableOpacity
              style={styles.registerButton}
              onPress={() => router.push('/register' as any)}
              activeOpacity={0.8}
            >
              <Ionicons
                name="person-add-outline"
                size={platform.button.md.iconSize}
                color={colors.primary}
                style={styles.loginIcon}
              />
              <Text style={styles.registerButtonText}>Create an Account</Text>
            </TouchableOpacity>

            {/* Security Note */}
            <View style={styles.securityContainer}>
              <Ionicons name="shield-checkmark-outline" size={14} color={colors.textSecondary} />
              <Text style={styles.securityText}>
                Your data is secured with 256-bit encryption
              </Text>
            </View>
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
  formSheet: {
    flex: 1,
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: 0,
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
  title: {
    fontSize: platform.normalize.fontSize.h1,
    lineHeight: platform.normalize.lineHeight.h1,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: platform.normalize.fontSize.caption,
    lineHeight: platform.normalize.lineHeight.caption,
    color: colors.textSecondary,
    marginBottom: spacing.md,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: radius.md,
    padding: spacing.sm + 2,
    marginBottom: spacing.md,
  },
  errorIconContainer: {
    width: 32,
    height: 32,
    borderRadius: radius.sm,
    backgroundColor: colors.error,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.sm,
  },
  errorTextContainer: {
    flex: 1,
  },
  errorTitle: {
    fontSize: platform.normalize.fontSize.caption,
    fontWeight: '600',
    color: colors.error,
    marginBottom: 2,
  },
  errorMessage: {
    fontSize: typography.small,
    color: colors.error,
  },
  forgotPasswordContainer: {
    alignSelf: 'flex-end',
    marginTop: -spacing.sm,
    marginBottom: spacing.md,
    minHeight: 32,
    justifyContent: 'center',
  },
  forgotPasswordText: {
    fontSize: platform.normalize.fontSize.caption,
    color: colors.primary,
    fontWeight: '600',
  },
  loginButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
    minHeight: platform.button.lg.minHeight,
    paddingHorizontal: platform.button.lg.paddingHorizontal,
    paddingVertical: 0,
    borderRadius: platform.button.lg.borderRadius,
  },
  loginButtonDisabled: {
    opacity: 0.65,
    ...platform.button.disabledFlat,
  },
  loginIcon: {
    marginRight: spacing.sm,
  },
  loginButtonText: {
    color: '#FFFFFF',
    fontSize: platform.button.lg.fontSize,
    lineHeight: platform.button.lg.lineHeight,
    fontWeight: platform.button.lg.fontWeight,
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
  registerButton: {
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
  registerButtonText: {
    color: colors.primary,
    fontSize: platform.button.md.fontSize,
    lineHeight: platform.button.md.lineHeight,
    fontWeight: platform.button.md.fontWeight,
  },
  securityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.lg,
    marginBottom: spacing.xs,
    gap: 6,
  },
  securityText: {
    fontSize: typography.small,
    color: colors.textSecondary,
  },
}));
