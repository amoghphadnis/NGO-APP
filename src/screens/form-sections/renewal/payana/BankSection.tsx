import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { StyleSheet, Text, View } from 'react-native';

import FormCard from '@/components/common/FormCard';
import FormSectionHeader from '@/components/common/FormSectionHeader';
import VPInputField from '@/components/common/VPInputField';
import FormScreenLayout from '@/components/layout/FormScreenLayout';
import { useFormEngineStore } from '@/store/useFormEngineStore';
import { spacing } from '@/theme/spacing';
import {
  RenewalPayanaBankFormValues,
  renewalPayanaBankSchema,
} from '@/validation/renewalPayanaSchemas';

export default function RenewalPayanaBankSection({ navigation }: any) {
  const { formData, updateSectionData, markStepComplete, updateValidationState } =
    useFormEngineStore();

  const savedData = (formData as any)?.bank || {};

  const { control, handleSubmit } =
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

  const onSubmit = (data: RenewalPayanaBankFormValues) => {
    updateSectionData('bank', data);
    updateValidationState('bank', { isValid: true, data });
    markStepComplete(5);
    navigation.navigate('documents');
  };

  return (
    <FormScreenLayout
      title="Bank Details"
      step={5}
      totalSteps={7}
      onBack={navigation.goBack}
      onNext={handleSubmit(onSubmit)}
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
          Note: The financial support amount will be transferred directly to student's bank account. Make sure you are giving the right details.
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
              onChangeText={onChange}
              keyboardType="number-pad"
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
              onChangeText={onChange}
              autoCapitalize="characters"
              maxLength={11}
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

const styles = StyleSheet.create({
  infoBanner: {
    backgroundColor: '#eff6ff',
    borderWidth: 1,
    borderColor: '#bfdbfe',
    borderRadius: 8,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  infoBannerText: {
    fontSize: 13,
    color: '#1e40af',
    lineHeight: 18,
  },
});
