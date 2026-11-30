import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';

import FormCard from '@/components/common/FormCard';
import FormSectionHeader from '@/components/common/FormSectionHeader';
import ModalSelectField, { Option } from '@/components/common/ModalSelectField';
import VPInputField from '@/components/common/VPInputField';
import FormScreenLayout from '@/components/layout/FormScreenLayout';
import { useFormEngineStore } from '@/store/useFormEngineStore';
import {
  RenewalPayanaFamilyFormValues,
  renewalPayanaFamilySchema,
} from '@/validation/renewalPayanaSchemas';

const FATHER_OCCUPATION_OPTIONS: Option<string>[] = [
  { value: '1', label: 'Divorced' },
  { value: '2', label: 'Not Supporting' },
  { value: '3', label: 'Departed' },
  { value: '4', label: 'Left' },
  { value: '5', label: 'Not Working' },
  { value: '6', label: 'Expired' },
];

const MOTHER_OCCUPATION_OPTIONS: Option<string>[] = [
  { value: '1', label: 'Coolie' },
  { value: '2', label: 'Daily wages' },
  { value: '3', label: 'Home maker' },
  { value: '4', label: 'Not working' },
  { value: '5', label: 'Tailor' },
  { value: '6', label: 'Expired' },
  { value: '7', label: 'Other' },
  { value: '8', label: 'Anganwadi helper' },
  { value: '9', label: 'Vegetable seller' },
  { value: '11', label: 'Petty shop' },
];

const COLLEGE_TYPE_OPTIONS: Option<string>[] = [
  { value: '1', label: 'Government' },
  { value: '2', label: 'Aided' },
  { value: '3', label: 'Private' },
];

export default function RenewalPayanaFamilySection({ navigation }: any) {
  const { formData, updateSectionData, markStepComplete, updateValidationState } =
    useFormEngineStore();

  const savedData = (formData as any)?.family || {};

  const { control, handleSubmit, watch } =
    useForm<RenewalPayanaFamilyFormValues>({
      resolver: zodResolver(renewalPayanaFamilySchema),
      defaultValues: {
        fatherOccupation: savedData.fatherOccupation ? String(savedData.fatherOccupation) : '',
        motherOccupation: savedData.motherOccupation ? String(savedData.motherOccupation) : '',
        otherOccupation: savedData.otherOccupation || '',
        familyIncome: savedData.familyIncome !== undefined ? Number(savedData.familyIncome) : ('' as any),
        bankBalance: savedData.bankBalance !== undefined ? Number(savedData.bankBalance) : 0,
        collegeName: savedData.collegeName || '',
        collegeType: savedData.collegeType ? String(savedData.collegeType) : '',
        collegeContact: savedData.collegeContact || '',
      },
      mode: 'onChange',
    });

  const selectedMotherOccupation = watch('motherOccupation');
  const isOtherMotherOccupation = selectedMotherOccupation === '7';

  const onSubmit = (data: RenewalPayanaFamilyFormValues) => {
    updateSectionData('family', data);
    updateValidationState('family', { isValid: true, data });
    markStepComplete(2);
    navigation.navigate('academic');
  };

  return (
    <FormScreenLayout
      title="Family & Education"
      step={2}
      totalSteps={7}
      onBack={navigation.goBack}
      onNext={handleSubmit(onSubmit)}
      nextLabel="Save & Continue"
    >
      <FormSectionHeader
        icon="people"
        title="Family & Institution Details"
        subtitle="Parental background and college information"
      />

      <FormCard>
        {/* Father Occupation */}
        <Controller
          control={control}
          name="fatherOccupation"
          render={({ field: { onChange, value }, fieldState: { error } }) => (
            <ModalSelectField
              label="Father Occupation *"
              placeholder="Select Father Occupation"
              options={FATHER_OCCUPATION_OPTIONS}
              value={value || undefined}
              onChange={onChange}
              error={error?.message}
            />
          )}
        />

        {/* Mother Occupation */}
        <Controller
          control={control}
          name="motherOccupation"
          render={({ field: { onChange, value }, fieldState: { error } }) => (
            <ModalSelectField
              label="Mother Occupation *"
              placeholder="Select Mother Occupation"
              options={MOTHER_OCCUPATION_OPTIONS}
              value={value || undefined}
              onChange={onChange}
              error={error?.message}
            />
          )}
        />

        {/* Other Mother Occupation */}
        {isOtherMotherOccupation && (
          <Controller
            control={control}
            name="otherOccupation"
            render={({ field: { onChange, value }, fieldState: { error } }) => (
              <VPInputField
                label="Mother's Occupation (If Other) *"
                placeholder="Specify occupation"
                value={value}
                onChangeText={onChange}
                error={error?.message}
              />
            )}
          />
        )}

        {/* Family Annual Income */}
        <Controller
          control={control}
          name="familyIncome"
          render={({ field: { onChange, value }, fieldState: { error } }) => (
            <VPInputField
              label="Family Annual Income (₹) *"
              placeholder="e.g. 50000"
              value={value !== undefined ? String(value) : ''}
              onChangeText={(text) => onChange(text ? Number(text) : 0)}
              keyboardType="numeric"
              error={error?.message}
            />
          )}
        />

        {/* Parents Bank Balance */}
        <Controller
          control={control}
          name="bankBalance"
          render={({ field: { onChange, value }, fieldState: { error } }) => (
            <VPInputField
              label="Parents Bank Balance (₹)"
              placeholder="e.g. 5000"
              value={value !== undefined ? String(value) : ''}
              onChangeText={(text) => onChange(text ? Number(text) : 0)}
              keyboardType="numeric"
              error={error?.message}
            />
          )}
        />

        {/* College / School Name */}
        <Controller
          control={control}
          name="collegeName"
          render={({ field: { onChange, value }, fieldState: { error } }) => (
            <VPInputField
              label="College / School Name *"
              placeholder="Full name of college/school"
              value={value}
              onChangeText={onChange}
              error={error?.message}
            />
          )}
        />

        {/* College Type */}
        <Controller
          control={control}
          name="collegeType"
          render={({ field: { onChange, value }, fieldState: { error } }) => (
            <ModalSelectField
              label="College / School Type *"
              placeholder="Select College Type"
              options={COLLEGE_TYPE_OPTIONS}
              value={value || undefined}
              onChange={onChange}
              error={error?.message}
            />
          )}
        />

        {/* College Contact Number */}
        <Controller
          control={control}
          name="collegeContact"
          render={({ field: { onChange, value }, fieldState: { error } }) => (
            <VPInputField
              label="College / School Contact Number"
              placeholder="10-digit phone number"
              value={value}
              onChangeText={onChange}
              keyboardType="phone-pad"
              maxLength={10}
              error={error?.message}
            />
          )}
        />
      </FormCard>
    </FormScreenLayout>
  );
}
