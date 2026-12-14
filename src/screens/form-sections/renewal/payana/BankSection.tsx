import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { Alert, StyleSheet, Text, View } from 'react-native';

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
import { spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';
import { radius } from '@/theme/radius';
import {
  RenewalPayanaBankFormValues,
  renewalPayanaBankSchema,
} from '@/validation/renewalPayanaSchemas';
import { withInterFontStyles } from '@/theme/interFont';

export default function RenewalPayanaBankSection({ navigation }: any) {
  const { formData, updateSectionData, markStepComplete, updateValidationState } =
    useFormEngineStore();

  const savedData = (formData as any)?.bank || {};

  const { control, handleSubmit, watch } =
    useForm<RenewalPayanaBankFormValues>({
      resolver: zodResolver(renewalPayanaBankSchema),
      defaultValues: {
        accountHolder: savedData.accountHolder || '',
        accountNumber: savedData.accountNumber || '',
        ifsc: savedData.ifsc || '',
        bankName: savedData.bankName || '',
        branch: savedData.branch || '',
      },
      mode: 'onChange',
    });

  const isStepValid = useStepValidity(renewalPayanaBankSchema, watch);

  const onSubmit = (data: RenewalPayanaBankFormValues) => {
    updateSectionData('bank', data);
    updateValidationState('bank', { isValid: true, data });
    markStepComplete(5);
    navigation.navigate('documents');
  };

  const onInvalid = () => {
    Alert.alert('Missing Required Details', 'Please fill all details marked with * before proceeding.');
  };

  return (
    <FormScreenLayout
      title="Bank Details"
      step={5}
      totalSteps={7}
      onBack={navigation.goBack}
      onNext={handleSubmit(onSubmit, onInvalid)}
      nextDisabled={!isStepValid}
      nextLabel="Save & Continue"
    >
      <FormSectionHeader
        icon="card"
        title="Student Bank Account"
        subtitle="Direct benefit transfer details"
      />

      {/* Info note */}
      <View style={styles.infoBanner}>
        <Text style={styles.infoBannerText}>
          Note: The financial support amount will be transferred directly to student&apos;s bank account. Make sure you are giving the right details.
        </Text>
      </View>

      <FormCard>
        {/* Account Holder Name */}
        <Controller
          control={control}
          name="accountHolder"
          render={({ field: { onChange, value }, fieldState: { error } }) => (
            <VPInputField
              label="Student Account Holder Name as per Passbook *"
              placeholder="Name as printed in passbook"
              value={value}
              onChangeText={onChange}
              error={error?.message}
            />
          )}
        />

        {/* Account Number */}
        <Controller
          control={control}
          name="accountNumber"
          render={({ field: { onChange, value }, fieldState: { error } }) => (
            <VPInputField
              label="Bank Account Number *"
              placeholder="Enter bank account number"
              value={value}
              onChangeText={(text) => onChange(sanitizeBankAccountDigits(text))}
              keyboardType="number-pad"
              maxLength={BANK_ACCOUNT_MAX_LENGTH}
              error={error?.message}
            />
          )}
        />

        {/* IFSC Code */}
        <Controller
          control={control}
          name="ifsc"
          render={({ field: { onChange, value }, fieldState: { error } }) => (
            <VPInputField
              label="IFSC Code *"
              placeholder="e.g. SBIN0001234"
              value={value}
              onChangeText={(text) => onChange(sanitizeIfscInput(text))}
              autoCapitalize="characters"
              maxLength={IFSC_LENGTH}
              error={error?.message}
            />
          )}
        />

        {/* Bank Name */}
        <Controller
          control={control}
          name="bankName"
          render={({ field: { onChange, value }, fieldState: { error } }) => (
            <VPInputField
              label="Bank Name *"
              placeholder="e.g. State Bank of India"
              value={value}
              onChangeText={onChange}
              error={error?.message}
            />
          )}
        />

        {/* Branch Name */}
        <Controller
          control={control}
          name="branch"
          render={({ field: { onChange, value }, fieldState: { error } }) => (
            <VPInputField
              label="Bank Branch Name *"
              placeholder="e.g. Dharwad Main Branch"
              value={value}
              onChangeText={onChange}
              error={error?.message}
            />
          )}
        />
      </FormCard>
    </FormScreenLayout>
  );
}

const styles = StyleSheet.create(
  withInterFontStyles({
  infoBanner: {
    backgroundColor: '#eff6ff',
    borderWidth: 1,
    borderColor: '#bfdbfe',
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  infoBannerText: {
    fontSize: typography.caption,
    color: '#1e40af',
    lineHeight: 18,
  },
}));
