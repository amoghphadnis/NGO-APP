import { Ionicons } from '@expo/vector-icons';
import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { Alert, StyleSheet, Text, View } from 'react-native';

import DecimalInputField from '@/components/common/DecimalInputField';
import FormCard from '@/components/common/FormCard';
import FormSectionHeader from '@/components/common/FormSectionHeader';
import VPInputField from '@/components/common/VPInputField';
import FormScreenLayout from '@/components/layout/FormScreenLayout';
import { useStepValidity } from '@/hooks/useStepValidity';
import { useFormEngineStore } from '@/store/useFormEngineStore';
import {
  BANK_ACCOUNT_MAX_LENGTH,
  IFSC_LENGTH,
  sanitizeBankAccountDigits,
  sanitizeIfscInput,
} from '@/utils/bankInput';
import { colors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';
import { radius } from '@/theme/radius';
import {
  RenewalProfessionalBankFormValues,
  renewalProfessionalBankSchema,
} from '@/validation/renewalProfessionalSchemas';
import { withInterFontStyles } from '@/theme/interFont';

export default function RenewalProfessionalBankSection({ navigation }: any) {
  const { formData, updateSectionData, markStepComplete, updateValidationState } =
    useFormEngineStore();

  const savedData = (formData as any)?.bank || {};

  const { control, handleSubmit, formState, watch } =
    useForm<RenewalProfessionalBankFormValues>({
      resolver: zodResolver(renewalProfessionalBankSchema),
      defaultValues: {
        accountHolderName: savedData.accountHolderName || '',
        bankAccountNumber: savedData.bankAccountNumber || '',
        bankName: savedData.bankName || '',
        ifscCode: savedData.ifscCode || '',
        bankBranchName: savedData.bankBranchName || '',
        parentsBankBalance: savedData.parentsBankBalance ?? (null as any),
      },
      mode: 'onChange',
    });

  const isStepValid = useStepValidity(renewalProfessionalBankSchema, watch);

  const onSubmit = (data: RenewalProfessionalBankFormValues) => {
    updateSectionData('bank', data);
    updateValidationState('bank', { isValid: true, data });
    markStepComplete(3);
    navigation.navigate('documents');
  };

  const onInvalid = () => {
    Alert.alert('Missing Required Details', 'Please fill all details marked with * before proceeding.');
  };

  return (
    <FormScreenLayout
      title="Account Details"
      step={3}
      totalSteps={6}
      onBack={navigation.goBack}
      onNext={handleSubmit(onSubmit, onInvalid)}
      nextDisabled={!isStepValid}
      nextLabel="Save & Continue"
    >
      <FormSectionHeader
        icon="card"
        title="Section 3: Account Details"
        subtitle="Student bank account and parents balance"
        showRequired
      />

      {/* Info Notice Banner */}
      <View style={styles.noticeBanner}>
        <Ionicons name="information-circle" size={20} color="#0284c7" style={{ marginRight: 8, marginTop: 2 }} />
        <Text style={styles.noticeText}>
          Enter your bank account details as per your bank passbook. The financial assistance amount will be transferred directly to this account.
        </Text>
      </View>

      <FormCard>
        {/* Student Account Holder Name */}
        <Controller
          control={control}
          name="accountHolderName"
          render={({ field: { onChange, value } }) => (
            <VPInputField
              label="Student Account Holder Name (as per passbook)"
              value={value}
              onChangeText={onChange}
              placeholder="Full name as printed in passbook"
              error={formState.errors.accountHolderName?.message}
              required
            />
          )}
        />

        {/* Bank Account Number */}
        <Controller
          control={control}
          name="bankAccountNumber"
          render={({ field: { onChange, value } }) => (
            <VPInputField
              label="Bank Account Number"
              value={value}
              onChangeText={(text) => onChange(sanitizeBankAccountDigits(text))}
              placeholder="Enter bank account number"
              keyboardType="number-pad"
              maxLength={BANK_ACCOUNT_MAX_LENGTH}
              error={formState.errors.bankAccountNumber?.message}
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

        {/* Bank Branch Name */}
        <Controller
          control={control}
          name="bankBranchName"
          render={({ field: { onChange, value } }) => (
            <VPInputField
              label="Bank Branch Name"
              value={value}
              onChangeText={onChange}
              placeholder="e.g. Main Branch, Dharwad"
              error={formState.errors.bankBranchName?.message}
              required
            />
          )}
        />

        {/* Parents Bank Balance */}
        <Controller
          control={control}
          name="parentsBankBalance"
          render={({ field: { onChange, value } }) => (
            <DecimalInputField
              label="Parents Bank Balance (Earning Member)"
              value={value}
              onChangeValue={onChange}
              placeholder="Enter balance in ₹"
              error={formState.errors.parentsBankBalance?.message}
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
  noticeBanner: {
    backgroundColor: '#f0f9ff',
    borderColor: '#7dd3fc',
    borderWidth: 1,
    borderRadius: radius.md,
    padding: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  noticeText: {
    flex: 1,
    color: '#0369a1',
    fontSize: typography.caption,
    lineHeight: 18,
  },
}));
