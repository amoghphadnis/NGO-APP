import { Ionicons } from '@expo/vector-icons';
import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { StyleSheet, Text, View } from 'react-native';

import DecimalInputField from '@/components/common/DecimalInputField';
import FormCard from '@/components/common/FormCard';
import FormSectionHeader from '@/components/common/FormSectionHeader';
import VPInputField from '@/components/common/VPInputField';
import FormScreenLayout from '@/components/layout/FormScreenLayout';
import { useFormEngineStore } from '@/store/useFormEngineStore';
import { colors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import {
  RenewalPucBankFormValues,
  renewalPucBankSchema,
} from '@/validation/renewalPucSchemas';

export default function RenewalPucBankSection({ navigation }: any) {
  const { formData, updateSectionData, markStepComplete, updateValidationState } =
    useFormEngineStore();

  const savedData = (formData as any)?.bank || {};

  const { control, handleSubmit, formState } =
    useForm<RenewalPucBankFormValues>({
      resolver: zodResolver(renewalPucBankSchema),
      defaultValues: {
        accountHolderName: savedData.accountHolderName || '',
        accountNumber: savedData.accountNumber || '',
        ifsc: savedData.ifsc || '',
        bankName: savedData.bankName || '',
        branchName: savedData.branchName || '',
        parentBankBalance: savedData.parentBankBalance ?? 0,
      },
      mode: 'onChange',
    });

  const onSubmit = (data: RenewalPucBankFormValues) => {
    updateSectionData('bank', data);
    updateValidationState('bank', { isValid: true, data });
    markStepComplete(4);
    navigation.navigate('documents');
  };

  return (
    <FormScreenLayout
      title="Account Details"
      step={4}
      totalSteps={7}
      onBack={navigation.goBack}
      onNext={handleSubmit(onSubmit)}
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
              onChangeText={onChange}
              placeholder="Enter bank account number"
              keyboardType="number-pad"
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
              onChangeText={onChange}
              placeholder="e.g. SBIN0001234"
              autoCapitalize="characters"
              maxLength={11}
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
              value={value ?? 0}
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

const styles = StyleSheet.create({
  noticeBanner: {
    backgroundColor: '#f0f9ff',
    borderColor: '#7dd3fc',
    borderWidth: 1,
    borderRadius: 10,
    padding: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  noticeText: {
    flex: 1,
    color: '#0369a1',
    fontSize: 13.5,
    lineHeight: 18,
  },
});
