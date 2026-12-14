import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { Alert, StyleSheet, Text, View } from 'react-native';

import FormCard from '@/components/common/FormCard';
import FormSectionHeader from '@/components/common/FormSectionHeader';
import VPInputField from '@/components/common/VPInputField';
import FormScreenLayout from '@/components/layout/FormScreenLayout';
import { useStepValidity } from '@/hooks/useStepValidity';
import { useFormEngineStore } from '@/store/useFormEngineStore';
import { colors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';
import { radius } from '@/theme/radius';
import {
  BANK_ACCOUNT_MAX_LENGTH,
  IFSC_LENGTH,
  sanitizeBankAccountDigits,
  sanitizeIfscInput,
} from '@/utils/bankInput';
import {
  payanaUnifiedBankSchema,
  PayanaUnifiedBankFormValues,
} from '@/validation/payanaSchemas';
import { withInterFontStyles } from '@/theme/interFont';

export default function PayanaBankSection({ navigation }: any) {
  const {
    updateSectionData,
    markStepComplete,
    updateValidationState,
    formData,
  } = useFormEngineStore();

  const existingBank = (formData as any).bank ?? {};

  const { control, handleSubmit, formState, watch } = useForm<PayanaUnifiedBankFormValues>({
    defaultValues: {
      accountHolderName: existingBank.accountHolderName ?? '',
      bankAccountNo: existingBank.bankAccountNo ?? '',
      ifscCode: existingBank.ifscCode ?? '',
      bankName: existingBank.bankName ?? '',
      branchName: existingBank.branchName ?? '',
    },
    resolver: zodResolver(payanaUnifiedBankSchema),
    mode: 'onChange',
  });

  const onSubmit = (data: PayanaUnifiedBankFormValues) => {
    updateSectionData('bank', data);
    updateValidationState('bank', { isValid: true, data });
    markStepComplete(4);
    navigation.navigate('documents');
  };

  const isStepValid = useStepValidity(payanaUnifiedBankSchema, watch);

  const onInvalid = () => {
    Alert.alert('Missing Required Details', 'Please fill all details marked with * before proceeding.');
  };

  return (
    <FormScreenLayout
      title="Bank Details"
      step={4}
      totalSteps={7}
      onBack={navigation.goBack}
      onNext={handleSubmit(onSubmit, onInvalid)}
      nextDisabled={!isStepValid}
    >
      <FormSectionHeader
        icon="card"
        title="Student Bank Details"
        subtitle="Fields marked with * are required"
        showRequired
      />

      <FormCard>
        {/* Portal Note Box */}
        <View style={styles.noteBanner}>
          <Text style={styles.noteTitle}>Note:</Text>
          <Text style={styles.noteText}>
            The financial support amount will be transferred directly to students bank account. Make sure you are giving the right details.
          </Text>
        </View>

        {/* Account Holder Name */}
        <Controller
          control={control}
          name="accountHolderName"
          render={({ field: { onChange, value } }) => (
            <VPInputField
              label="Student Account holder name as per Passbook"
              value={value}
              onChangeText={onChange}
              placeholder="Name as printed in passbook"
              autoCapitalize="words"
              error={formState.errors.accountHolderName?.message}
              required
            />
          )}
        />

        {/* Bank Account Number */}
        <Controller
          control={control}
          name="bankAccountNo"
          render={({ field: { onChange, value } }) => (
            <VPInputField
              label="Bank Account Number"
              value={value}
              onChangeText={(text) => onChange(sanitizeBankAccountDigits(text))}
              placeholder="Enter bank account number"
              keyboardType="number-pad"
              maxLength={BANK_ACCOUNT_MAX_LENGTH}
              error={formState.errors.bankAccountNo?.message}
              required
            />
          )}
        />

        {/* IFSC Code */}
        <Controller
          control={control}
          name="ifscCode"
          render={({ field: { onChange, value } }) => (
            <VPInputField
              label="IFSC Code"
              value={value}
              onChangeText={(text) => onChange(sanitizeIfscInput(text))}
              placeholder="e.g. SBIN0001234"
              autoCapitalize="characters"
              maxLength={IFSC_LENGTH}
              error={formState.errors.ifscCode?.message}
              required
            />
          )}
        />

        {/* Bank Name */}
        <Controller
          control={control}
          name="bankName"
          render={({ field: { onChange, value } }) => (
            <VPInputField
              label="Bank Name"
              value={value}
              onChangeText={onChange}
              placeholder="e.g. State Bank of India"
              error={formState.errors.bankName?.message}
              required
            />
          )}
        />

        {/* Bank Branch Name */}
        <Controller
          control={control}
          name="branchName"
          render={({ field: { onChange, value } }) => (
            <VPInputField
              label="Bank Branch Name"
              value={value}
              onChangeText={onChange}
              placeholder="e.g. Dharwad Main Branch"
              error={formState.errors.branchName?.message}
              required
            />
          )}
        />
      </FormCard>
    </FormScreenLayout>
  );
}

const styles = StyleSheet.create(
  withInterFontStyles({
  noteBanner: {
    backgroundColor: '#eff6ff',
    borderWidth: 1,
    borderColor: '#bfdbfe',
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  noteTitle: {
    fontSize: typography.body,
    fontWeight: '700',
    color: '#1e40af',
    marginBottom: 2,
  },
  noteText: {
    fontSize: typography.caption,
    color: '#1e3a8a',
    lineHeight: 18,
  },
}));
