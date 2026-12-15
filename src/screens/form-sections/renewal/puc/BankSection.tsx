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
  RenewalPucBankFormValues,
  renewalPucBankSchema,
} from '@/validation/renewalPucSchemas';
import { withInterFontStyles } from '@/theme/interFont';

export default function RenewalPucBankSection({ navigation }: any) {
  const { formData, updateSectionData, markStepComplete, updateValidationState } =
    useFormEngineStore();

  const savedData = (formData as any)?.bank || {};

  const { control, handleSubmit, formState, watch } =
    useForm<RenewalPucBankFormValues>({
      resolver: zodResolver(renewalPucBankSchema),
      defaultValues: {
        accountHolderName: savedData.accountHolderName || '',
        accountNumber: savedData.accountNumber || '',
        ifsc: savedData.ifsc || '',
        bankName: savedData.bankName || '',
        branchName: savedData.branchName || '',
        parentBankBalance: savedData.parentBankBalance ?? (null as any),
      },
      mode: 'onChange',
    });

  const isStepValid = useStepValidity(renewalPucBankSchema, watch);

  const onSubmit = (data: RenewalPucBankFormValues) => {
    updateSectionData('bank', data);
    updateValidationState('bank', { isValid: true, data });
    markStepComplete(4);
    navigation.navigate('documents');
  };

  const onInvalid = () => {
    Alert.alert('Missing Required Details', 'Please fill all details marked with * before proceeding.');
  };

  return (
    <FormScreenLayout
      title="Account Details"
      step={4}
      totalSteps={7}
      onBack={navigation.goBack}
      onNext={handleSubmit(onSubmit, onInvalid)}
      nextDisabled={!isStepValid}
      nextLabel="Save & Continue"
    >
      <FormSectionHeader
        icon="card"
        title="Section 4: Account Details"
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
          name="accountNumber"
          render={({ field: { onChange, value } }) => (
            <VPInputField
              label="Bank Account Number"
              value={value}
              onChangeText={(text) => onChange(sanitizeBankAccountDigits(text))}
              placeholder="Enter bank account number"
              keyboardType="number-pad"
              maxLength={BANK_ACCOUNT_MAX_LENGTH}
              error={formState.errors.accountNumber?.message}
              required
            />
          )}
        />

        {/* IFSC Code */}
        <Controller
          control={control}
          name="ifsc"
          render={({ field: { onChange, value } }) => (
            <VPInputField
              label="IFSC Code"
              value={value}
              onChangeText={(text) => onChange(sanitizeIfscInput(text))}
              placeholder="e.g. SBIN0001234"
              autoCapitalize="characters"
              maxLength={IFSC_LENGTH}
              error={formState.errors.ifsc?.message}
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
              placeholder="e.g. Main Branch, Dharwad"
              error={formState.errors.branchName?.message}
              required
            />
          )}
        />

        {/* Parents Bank Balance */}
        <Controller
          control={control}
          name="parentBankBalance"
          render={({ field: { onChange, value } }) => (
            <DecimalInputField
              label="Parents Bank Balance (Earning Member)"
              value={value}
              onChangeValue={onChange}
              placeholder="Enter balance in ₹"
              error={formState.errors.parentBankBalance?.message}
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
