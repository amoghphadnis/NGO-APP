import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Alert, StyleSheet, Text, View } from 'react-native';

import { getPayanaDropdowns } from '@/api/forms/payanaApi';
import FormCard from '@/components/common/FormCard';
import FormSectionHeader from '@/components/common/FormSectionHeader';
import ModalSelectField, { Option } from '@/components/common/ModalSelectField';
import VPInputField from '@/components/common/VPInputField';
import FormScreenLayout from '@/components/layout/FormScreenLayout';
import { useStepValidity } from '@/hooks/useStepValidity';
import { useFormEngineStore } from '@/store/useFormEngineStore';
import { colors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';
import { radius } from '@/theme/radius';
import { sanitizeDecimalInput } from '@/utils/decimalInput';
import {
  payanaUnifiedAcademicSchema,
  PayanaUnifiedAcademicFormValues,
} from '@/validation/payanaSchemas';
import { withInterFontStyles } from '@/theme/interFont';

export default function PayanaAcademicSection({ navigation }: any) {
  const {
    updateSectionData,
    markStepComplete,
    updateValidationState,
    formData,
  } = useFormEngineStore();

  const [collegeTypeOptions, setCollegeTypeOptions] = useState<Option<number>[]>([]);

  useEffect(() => {
    async function loadDropdowns() {
      const response = await getPayanaDropdowns();
      if (response.success && response.data) {
        setCollegeTypeOptions(
          response.data.collegeTypes?.map((c: any) => ({
            value: Number(c.value),
            label: c.label,
          })) || []
        );
      }
    }
    loadDropdowns();
  }, []);

  const existingAcademic = (formData as any).academic ?? {};

  const { control, handleSubmit, formState, watch } = useForm<PayanaUnifiedAcademicFormValues>({
    defaultValues: {
      collegeName: existingAcademic.collegeName ?? '',
      collegeTypeID: existingAcademic.collegeTypeID ? Number(existingAcademic.collegeTypeID) : undefined,
      collegeCNumber: existingAcademic.collegeCNumber ?? '',
      courseSA: existingAcademic.courseSA ?? '',
      courseStream: existingAcademic.courseStream ?? '',
      annualFees: existingAcademic.annualFees ? String(existingAcademic.annualFees) : '',
      totalExpenses: existingAcademic.totalExpenses ? String(existingAcademic.totalExpenses) : '',
      reference: existingAcademic.reference ?? '',
      studentAchievements: existingAcademic.studentAchievements ?? '',
      securedPercentage: existingAcademic.securedPercentage ? String(existingAcademic.securedPercentage) : '',
    },
    resolver: zodResolver(payanaUnifiedAcademicSchema),
    mode: 'onChange',
  });

  const onSubmit = (data: PayanaUnifiedAcademicFormValues) => {
    updateSectionData('academic', data);
    updateValidationState('academic', { isValid: true, data });
    markStepComplete(3);
    navigation.navigate('bank');
  };

  const isStepValid = useStepValidity(payanaUnifiedAcademicSchema, watch);

  const onInvalid = () => {
    Alert.alert('Missing Required Details', 'Please fill all details marked with * before proceeding.');
  };

  return (
    <FormScreenLayout
      title="Academic Details"
      step={3}
      totalSteps={7}
      onBack={navigation.goBack}
      onNext={handleSubmit(onSubmit, onInvalid)}
      nextDisabled={!isStepValid}
    >
      {/* 1. Education Details */}
      <FormSectionHeader
        icon="school"
        title="Education Details"
        subtitle="Current school / college information"
        showRequired
      />

      <FormCard>
        {/* College / School Name */}
        <Controller
          control={control}
          name="collegeName"
          render={({ field: { onChange, value } }) => (
            <VPInputField
              label="College Name / School Name"
              value={value}
              onChangeText={onChange}
              placeholder="Enter college or school name"
              error={formState.errors.collegeName?.message}
              required
            />
          )}
        />

        {/* College / School Type */}
        <Controller
          control={control}
          name="collegeTypeID"
          render={({ field: { onChange, value } }) => (
            <ModalSelectField
              label="College / School Type"
              value={value}
              onChange={(val: any) => onChange(val ? Number(val) : undefined)}
              options={collegeTypeOptions}
              placeholder="Select college/school type"
              error={formState.errors.collegeTypeID?.message}
            />
          )}
        />

        {/* College / School Contact Number */}
        <Controller
          control={control}
          name="collegeCNumber"
          render={({ field: { onChange, value } }) => (
            <VPInputField
              label="College / School Contact Number"
              value={value}
              onChangeText={onChange}
              placeholder="10-digit college phone number"
              keyboardType="phone-pad"
              maxLength={10}
              error={formState.errors.collegeCNumber?.message}
            />
          )}
        />
      </FormCard>

      {/* 2. Current year details 2026-2027 */}
      <FormSectionHeader
        icon="calendar"
        title="Current year details 2026-2027"
        subtitle="Details of the course enrolled for this year"
        showRequired
      />

      <FormCard>
        {/* Course Studying / Applying */}
        <Controller
          control={control}
          name="courseSA"
          render={({ field: { onChange, value } }) => (
            <VPInputField
              label="Course Studying / Applying"
              value={value}
              onChangeText={onChange}
              placeholder="e.g. PUC-I Commerce, Diploma, B.Sc"
              error={formState.errors.courseSA?.message}
              required
            />
          )}
        />

        {/* Course Stream */}
        <Controller
          control={control}
          name="courseStream"
          render={({ field: { onChange, value } }) => (
            <VPInputField
              label="Course Stream"
              value={value}
              onChangeText={onChange}
              placeholder="e.g. Commerce, Science, Arts"
              error={formState.errors.courseStream?.message}
            />
          )}
        />

        {/* Annual College / School Fees */}
        <Controller
          control={control}
          name="annualFees"
          render={({ field: { onChange, value } }) => (
            <VPInputField
              label="Annual College / School Fees"
              value={String(value || '')}
              onChangeText={onChange}
              placeholder="Enter fees in ₹"
              keyboardType="number-pad"
              error={formState.errors.annualFees?.message}
              required
            />
          )}
        />

        {/* Total Educational Expenses for this year */}
        <Controller
          control={control}
          name="totalExpenses"
          render={({ field: { onChange, value } }) => (
            <VPInputField
              label="Total Educational Expenses for this year"
              value={String(value || '')}
              onChangeText={onChange}
              placeholder="Enter total expenses in ₹"
              keyboardType="number-pad"
              error={formState.errors.totalExpenses?.message}
              required
            />
          )}
        />

        {/* Reference */}
        <Controller
          control={control}
          name="reference"
          render={({ field: { onChange, value } }) => (
            <VPInputField
              label="Reference (Who Referred you regarding Payana)"
              value={value}
              onChangeText={onChange}
              placeholder="Enter referrer name or source"
              error={formState.errors.reference?.message}
            />
          )}
        />
      </FormCard>

      {/* 3. Academic year 2025-2026 Details */}
      <FormSectionHeader
        icon="ribbon"
        title="Academic year 2025-2026 Details"
        subtitle="Previous academic performance"
        showRequired
      />

      <FormCard>
        <View style={styles.sectionNote}>
          <Text style={styles.sectionNoteText}>
            Note: Enter the details of the Academic year 2025-2026
          </Text>
        </View>

        {/* Student Achievement in 2025-2026 */}
        <Controller
          control={control}
          name="studentAchievements"
          render={({ field: { onChange, value } }) => (
            <VPInputField
              label="Student Achievement in 2025-2026"
              value={value}
              onChangeText={onChange}
              placeholder="Academic, sports, cultural or other achievements"
              multiline
              numberOfLines={2}
              error={formState.errors.studentAchievements?.message}
            />
          )}
        />

        {/* Secured percentage in the academic year 2025-2026 */}
        <Controller
          control={control}
          name="securedPercentage"
          render={({ field: { onChange, value } }) => (
            <VPInputField
              label="Secured percentage in the academic year 2025-2026"
              value={String(value || '')}
              onChangeText={(text) => onChange(sanitizeDecimalInput(text))}
              placeholder="e.g. 85.5"
              keyboardType="decimal-pad"
              inputMode="decimal"
              error={formState.errors.securedPercentage?.message}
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
  sectionNote: {
    backgroundColor: '#f8fafc',
    padding: spacing.sm,
    borderRadius: radius.md,
    marginBottom: spacing.md,
    borderLeftWidth: 3,
    borderLeftColor: colors.primary,
  },
  sectionNoteText: {
    fontSize: typography.caption,
    color: colors.textSecondary,
    fontStyle: 'italic',
  },
}));
