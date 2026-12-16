import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Alert, StyleSheet, View } from 'react-native';

import { getPayanaDropdowns } from '@/api/forms/payanaApi';
import FormCard from '@/components/common/FormCard';
import FormSectionHeader from '@/components/common/FormSectionHeader';
import ModalSelectField, { Option } from '@/components/common/ModalSelectField';
import VPInputField from '@/components/common/VPInputField';
import FormScreenLayout from '@/components/layout/FormScreenLayout';
import { useStepValidity } from '@/hooks/useStepValidity';
import { useFormEngineStore } from '@/store/useFormEngineStore';
import { spacing } from '@/theme/spacing';
import {
  payanaUnifiedFamilySchema,
  PayanaUnifiedFamilyFormValues,
} from '@/validation/payanaSchemas';

export default function PayanaFamilySection({ navigation }: any) {
  const {
    updateSectionData,
    markStepComplete,
    updateValidationState,
    formData,
  } = useFormEngineStore();

  const [fatherOccOptions, setFatherOccOptions] = useState<Option<number>[]>([]);
  const [motherOccOptions, setMotherOccOptions] = useState<Option<number>[]>([]);
  const [casteOptions, setCasteOptions] = useState<Option<number>[]>([]);

  useEffect(() => {
    async function loadDropdowns() {
      const response = await getPayanaDropdowns();
      if (response.success && response.data) {
        setFatherOccOptions(
          response.data.fatherOcc?.map((o: any) => ({
            value: Number(o.value),
            label: o.label,
          })) || []
        );
        setMotherOccOptions(
          response.data.motherOcc?.map((o: any) => ({
            value: Number(o.value),
            label: o.label,
          })) || []
        );
        setCasteOptions(
          response.data.castes?.map((c: any) => ({
            value: Number(c.value),
            label: c.label,
          })) || []
        );
      }
    }
    loadDropdowns();
  }, []);

  const existingFamily = (formData as any).family ?? {};
  const existingCategory = (formData as any).category ?? {};

  const { control, handleSubmit, formState, watch } = useForm<PayanaUnifiedFamilyFormValues>({
    defaultValues: {
      fatherName: existingFamily.fatherName ?? '',
      motherName: existingFamily.motherName ?? '',
      fatherOccupationID: existingFamily.fatherOccupationID ? Number(existingFamily.fatherOccupationID) : undefined,
      motherOccupationID: existingFamily.motherOccupationID ? Number(existingFamily.motherOccupationID) : 0,
      familyIncome: existingFamily.familyIncome ? String(existingFamily.familyIncome) : '',
      parentBank: existingFamily.parentBank ? String(existingFamily.parentBank) : '',
      familyMembers: existingFamily.familyMembers ? String(existingFamily.familyMembers) : '',
      casteCategoryID: existingCategory.casteCategoryID ?? existingFamily.casteCategoryID ?? 0,
    },
    resolver: zodResolver(payanaUnifiedFamilySchema),
    mode: 'onChange',
  });

  const onSubmit = (data: PayanaUnifiedFamilyFormValues) => {
    updateSectionData('family', data);
    updateSectionData('category', {
      casteCategoryID: data.casteCategoryID,
    });

    updateValidationState('family', { isValid: true, data });
    markStepComplete(2);
    navigation.navigate('academic');
  };

  const isStepValid = useStepValidity(payanaUnifiedFamilySchema, watch);

  const onInvalid = () => {
    Alert.alert('Missing Required Details', 'Please fill all details marked with * before proceeding.');
  };

  return (
    <FormScreenLayout
      title="Family Details"
      step={2}
      totalSteps={7}
      onBack={navigation.goBack}
      onNext={handleSubmit(onSubmit, onInvalid)}
      nextDisabled={!isStepValid}
    >
      <FormSectionHeader
        icon="people"
        title="Family Details"
        subtitle="Fields marked with * are required"
        showRequired
      />

      <FormCard>
        {/* Father Name */}
        <Controller
          control={control}
          name="fatherName"
          render={({ field: { onChange, value } }) => (
            <VPInputField
              label="Father Name"
              value={value}
              onChangeText={onChange}
              placeholder="Enter father name"
              error={formState.errors.fatherName?.message}
              required
            />
          )}
        />

        {/* Mother Name */}
        <Controller
          control={control}
          name="motherName"
          render={({ field: { onChange, value } }) => (
            <VPInputField
              label="Mother Name"
              value={value}
              onChangeText={onChange}
              placeholder="Enter mother name"
              error={formState.errors.motherName?.message}
              required
            />
          )}
        />

        {/* Father Occupation (optional on website) */}
        <Controller
          control={control}
          name="fatherOccupationID"
          render={({ field: { onChange, value } }) => (
            <ModalSelectField
              label="Father Occupation"
              value={value}
              onChange={(val: any) => onChange(val ? Number(val) : undefined)}
              options={fatherOccOptions}
              placeholder="Select father occupation"
              error={formState.errors.fatherOccupationID?.message}
            />
          )}
        />

        {/* Mother Occupation */}
        <Controller
          control={control}
          name="motherOccupationID"
          render={({ field: { onChange, value } }) => (
            <ModalSelectField
              label="Mother Occupation"
              value={value}
              onChange={(val: any) => onChange(Number(val))}
              options={motherOccOptions}
              placeholder="Select mother occupation"
              error={formState.errors.motherOccupationID?.message}
              required
            />
          )}
        />

        {/* Family Annual Income */}
        <Controller
          control={control}
          name="familyIncome"
          render={({ field: { onChange, value } }) => (
            <VPInputField
              label="Family Annual Income"
              value={String(value || '')}
              onChangeText={onChange}
              placeholder="Enter annual income in ₹"
              keyboardType="number-pad"
              error={formState.errors.familyIncome?.message}
              required
            />
          )}
        />

        {/* Parents' Bank Balance */}
        <Controller
          control={control}
          name="parentBank"
          render={({ field: { onChange, value } }) => (
            <VPInputField
              label="Parents' Bank Balance"
              value={String(value || '')}
              onChangeText={onChange}
              placeholder="Enter bank balance in ₹"
              keyboardType="number-pad"
              error={formState.errors.parentBank?.message}
              required
            />
          )}
        />

        {/* Total No of Family Members */}
        <Controller
          control={control}
          name="familyMembers"
          render={({ field: { onChange, value } }) => (
            <VPInputField
              label="Total No of Family Members"
              value={String(value || '')}
              onChangeText={onChange}
              placeholder="e.g. 4"
              keyboardType="number-pad"
              error={formState.errors.familyMembers?.message}
              required
            />
          )}
        />
      </FormCard>

      {/* Category Details Header & Card */}
      <FormSectionHeader
        icon="pricetag"
        title="Category Details"
        subtitle="Social category information"
        showRequired
      />

      <FormCard>
        {/* Caste Category */}
        <Controller
          control={control}
          name="casteCategoryID"
          render={({ field: { onChange, value } }) => (
            <ModalSelectField
              label="Caste Category"
              value={value}
              onChange={(val: any) => onChange(Number(val))}
              options={casteOptions}
              placeholder="Select caste category"
              error={formState.errors.casteCategoryID?.message}
              required
            />
          )}
        />
      </FormCard>
    </FormScreenLayout>
  );
}

const styles = StyleSheet.create({
  cardPadding: {
    paddingVertical: spacing.sm,
  },
});
