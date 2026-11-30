import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';

import FormCard from '@/components/common/FormCard';
import FormSectionHeader from '@/components/common/FormSectionHeader';
import ModalSelectField, { Option } from '@/components/common/ModalSelectField';
import VPInputField from '@/components/common/VPInputField';
import FormScreenLayout from '@/components/layout/FormScreenLayout';
import { useFormEngineStore } from '@/store/useFormEngineStore';
import {
  RenewalPayanaAcademicFormValues,
  renewalPayanaAcademicSchema,
} from '@/validation/renewalPayanaSchemas';

const LETTERS_WRITTEN_OPTIONS: Option<number>[] = [
  { value: 1, label: '1' },
  { value: 2, label: '2' },
  { value: 3, label: '3' },
  { value: 4, label: '4' },
  { value: 5, label: '5+' },
];

export default function RenewalPayanaAcademicSection({ navigation }: any) {
  const { formData, updateSectionData, markStepComplete, updateValidationState } =
    useFormEngineStore();

  const savedData = (formData as any)?.academic || {};

  const { control, handleSubmit } =
    useForm<RenewalPayanaAcademicFormValues>({
      resolver: zodResolver(renewalPayanaAcademicSchema),
      defaultValues: {
        courseS: savedData.courseS || '',
        courseStream: savedData.courseStream || '',
        annualFees: savedData.annualFees !== undefined ? Number(savedData.annualFees) : ('' as any),
        totalExpenses: savedData.totalExpenses !== undefined ? Number(savedData.totalExpenses) : ('' as any),
        scholarshipAmount: savedData.scholarshipAmount !== undefined ? Number(savedData.scholarshipAmount) : ('' as any),
        donorName: savedData.donorName || '',
        lettersWritten: savedData.lettersWritten !== undefined ? Number(savedData.lettersWritten) : undefined,
        achievement: savedData.achievement || '',
        percentage: savedData.percentage !== undefined ? Number(savedData.percentage) : ('' as any),
        cetNeetRank: savedData.cetNeetRank !== undefined && savedData.cetNeetRank !== '' ? Number(savedData.cetNeetRank) : undefined,
      },
      mode: 'onChange',
    });

  const onSubmit = (data: RenewalPayanaAcademicFormValues) => {
    updateSectionData('academic', data);
    updateValidationState('academic', { isValid: true, data });
    markStepComplete(3);
    navigation.navigate('camp');
  };

  return (
    <FormScreenLayout
      title="Academic Details"
      step={3}
      totalSteps={7}
      onBack={navigation.goBack}
      onNext={handleSubmit(onSubmit)}
      nextLabel="Save & Continue"
    >
      {/* Current Year Details */}
      <FormSectionHeader
        icon="school"
        title="Current Year Details 2026-2027"
        subtitle="For Renewal Purpose"
      />

      <FormCard>
        {/* Course Studying / Applying */}
        <Controller
          control={control}
          name="courseS"
          render={({ field: { onChange, value }, fieldState: { error } }) => (
            <VPInputField
              label="Course Studying / Applying *"
              placeholder="e.g. B.Com, B.Sc, Diploma"
              value={value}
              onChangeText={onChange}
              error={error?.message}
            />
          )}
        />

        {/* Course Stream */}
        <Controller
          control={control}
          name="courseStream"
          render={({ field: { onChange, value }, fieldState: { error } }) => (
            <VPInputField
              label="Course Stream *"
              placeholder="e.g. Commerce, Science, Arts"
              value={value}
              onChangeText={onChange}
              error={error?.message}
            />
          )}
        />

        {/* Annual College Fees */}
        <Controller
          control={control}
          name="annualFees"
          render={({ field: { onChange, value }, fieldState: { error } }) => (
            <VPInputField
              label="Annual College / School Fees (₹) *"
              placeholder="e.g. 15000"
              value={value !== undefined ? String(value) : ''}
              onChangeText={(text) => onChange(text ? Number(text) : 0)}
              keyboardType="numeric"
              error={error?.message}
            />
          )}
        />

        {/* Total Educational Expenses */}
        <Controller
          control={control}
          name="totalExpenses"
          render={({ field: { onChange, value }, fieldState: { error } }) => (
            <VPInputField
              label="Total Educational Expenses for the Year (₹) *"
              placeholder="e.g. 25000"
              value={value !== undefined ? String(value) : ''}
              onChangeText={(text) => onChange(text ? Number(text) : 0)}
              keyboardType="numeric"
              error={error?.message}
            />
          )}
        />
      </FormCard>

      {/* Academic Year 2025-2026 Details */}
      <FormSectionHeader
        icon="ribbon"
        title="Academic Year 2025-2026 Details"
        subtitle="Enter the details of the academic year 2025-2026"
      />

      <FormCard>
        {/* Total Scholarship Amount */}
        <Controller
          control={control}
          name="scholarshipAmount"
          render={({ field: { onChange, value }, fieldState: { error } }) => (
            <VPInputField
              label="Total Scholarship Amount Received Last Year (₹) *"
              placeholder="e.g. 10000"
              value={value !== undefined ? String(value) : ''}
              onChangeText={(text) => onChange(text ? Number(text) : 0)}
              keyboardType="numeric"
              error={error?.message}
            />
          )}
        />

        {/* Donor Name */}
        <Controller
          control={control}
          name="donorName"
          render={({ field: { onChange, value }, fieldState: { error } }) => (
            <VPInputField
              label="Donor Name *"
              placeholder="Name of your sponsor / donor"
              value={value}
              onChangeText={onChange}
              error={error?.message}
            />
          )}
        />

        {/* Letters Written */}
        <Controller
          control={control}
          name="lettersWritten"
          render={({ field: { onChange, value }, fieldState: { error } }) => (
            <ModalSelectField
              label="Letters Written to Donor"
              placeholder="Select count"
              options={LETTERS_WRITTEN_OPTIONS}
              value={value || undefined}
              onChange={onChange}
              error={error?.message}
            />
          )}
        />

        {/* Secured Percentage */}
        <Controller
          control={control}
          name="percentage"
          render={({ field: { onChange, value }, fieldState: { error } }) => (
            <VPInputField
              label="Secured Percentage in 2025-2026 (%) *"
              placeholder="e.g. 85.5"
              value={value !== undefined ? String(value) : ''}
              onChangeText={(text) => onChange(text ? Number(text) : 0)}
              keyboardType="decimal-pad"
              error={error?.message}
            />
          )}
        />

        {/* Student Achievement */}
        <Controller
          control={control}
          name="achievement"
          render={({ field: { onChange, value }, fieldState: { error } }) => (
            <VPInputField
              label="Student Achievement in 2025-2026"
              placeholder="Any academic, sports, or extracurricular achievements"
              value={value}
              onChangeText={onChange}
              multiline
              numberOfLines={3}
              error={error?.message}
            />
          )}
        />

        {/* CET / NEET Rank */}
        <Controller
          control={control}
          name="cetNeetRank"
          render={({ field: { onChange, value }, fieldState: { error } }) => (
            <VPInputField
              label="CET / NEET Rank"
              placeholder="Enter rank if applicable"
              value={value !== undefined ? String(value) : ''}
              onChangeText={(text) => onChange(text ? Number(text) : undefined)}
              keyboardType="numeric"
              error={error?.message}
            />
          )}
        />
      </FormCard>
    </FormScreenLayout>
  );
}
