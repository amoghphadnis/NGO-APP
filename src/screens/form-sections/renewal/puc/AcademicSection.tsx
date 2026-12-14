import { Ionicons } from '@expo/vector-icons';
import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import DecimalInputField from '@/components/common/DecimalInputField';
import FormCard from '@/components/common/FormCard';
import FormSectionHeader from '@/components/common/FormSectionHeader';
import ModalSelectField, { Option } from '@/components/common/ModalSelectField';
import VPInputField from '@/components/common/VPInputField';
import FormScreenLayout from '@/components/layout/FormScreenLayout';
import { useStepValidity } from '@/hooks/useStepValidity';
import { useFormEngineStore } from '@/store/useFormEngineStore';
import { colors } from '@/theme/colors';
import { platform } from '@/theme/platform';
import { spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';
import {
  RenewalPucAcademicFormValues,
  renewalPucAcademicSchema,
} from '@/validation/renewalPucSchemas';
import { withInterFontStyles } from '@/theme/interFont';

const COLLEGE_TYPE_OPTIONS = ['Aided', 'Private', 'Government'] as const;

const COURSE_YEAR_OPTIONS: Option<string>[] = [
  { value: '1st Year', label: '1st Year' },
  { value: '2nd Year', label: '2nd Year' },
  { value: '3rd Year', label: '3rd Year' },
  { value: '4th Year', label: '4th Year' },
];

export default function RenewalPucAcademicSection({ navigation }: any) {
  const { formData, updateSectionData, markStepComplete, updateValidationState } =
    useFormEngineStore();

  const savedData = (formData as any)?.academic || {};

  const { control, handleSubmit, formState, watch } =
    useForm<RenewalPucAcademicFormValues>({
      resolver: zodResolver(renewalPucAcademicSchema),
      defaultValues: {
        latestResult: savedData.latestResult || '',
        scholarshipAmount: savedData.scholarshipAmount ?? (null as any),
        donorName: savedData.donorName || '',
        lettersCount: savedData.lettersCount ?? (null as any),
        course: savedData.course || '',
        courseYear: savedData.courseYear || '1st Year',
        courseStream: savedData.courseStream || '',
        collegeName: savedData.collegeName || '',
        collegeContact: savedData.collegeContact || '',
        collegeType: savedData.collegeType || 'Aided',
        collegeFees: savedData.collegeFees ?? (null as any),
        totalExpenses: savedData.totalExpenses ?? (null as any),
        achievements: savedData.achievements || '',
      },
      mode: 'onChange',
    });

  const isStepValid = useStepValidity(renewalPucAcademicSchema, watch);

  const onSubmit = (data: RenewalPucAcademicFormValues) => {
    updateSectionData('academic', data);
    updateValidationState('academic', { isValid: true, data });
    markStepComplete(2);
    navigation.navigate('camp');
  };

  const onInvalid = () => {
    Alert.alert('Missing Required Details', 'Please fill all details marked with * before proceeding.');
  };

  return (
    <FormScreenLayout
      title="Academic Details"
      step={2}
      totalSteps={7}
      onBack={navigation.goBack}
      onNext={handleSubmit(onSubmit, onInvalid)}
      nextDisabled={!isStepValid}
      nextLabel="Save & Continue"
    >
      <FormSectionHeader
        icon="school"
        title="Section 2: Academic Details"
        subtitle="Performance, course, and college details"
        showRequired
      />

      <FormCard>
        {/* Latest Result */}
        <Controller
          control={control}
          name="latestResult"
          render={({ field: { onChange, value } }) => (
            <VPInputField
              label="Latest Result (Percentage / SGPA)"
              value={value}
              onChangeText={onChange}
              placeholder="e.g. 85.5% or 8.5 SGPA"
              error={formState.errors.latestResult?.message}
              required
            />
          )}
        />

        {/* Total Scholarship Amount Received Last Year */}
        <Controller
          control={control}
          name="scholarshipAmount"
          render={({ field: { onChange, value } }) => (
            <DecimalInputField
              label="Total Scholarship Amount Received Last Year"
              value={value}
              onChangeValue={onChange}
              placeholder="e.g. 10000"
              error={formState.errors.scholarshipAmount?.message}
              required
            />
          )}
        />

        {/* Last Year Donor Name */}
        <Controller
          control={control}
          name="donorName"
          render={({ field: { onChange, value } }) => (
            <VPInputField
              label="Last Year Donor Name"
              value={value}
              onChangeText={onChange}
              placeholder="Name of last year donor"
              error={formState.errors.donorName?.message}
              required
            />
          )}
        />

        {/* Letters Count */}
        <Controller
          control={control}
          name="lettersCount"
          render={({ field: { onChange, value } }) => (
            <DecimalInputField
              label="How Many Letters You Wrote to Donor Last Year"
              value={value}
              onChangeValue={onChange}
              placeholder="e.g. 2"
              error={formState.errors.lettersCount?.message}
            />
          )}
        />

        {/* Course */}
        <Controller
          control={control}
          name="course"
          render={({ field: { onChange, value } }) => (
            <VPInputField
              label="Course Studying / Applying"
              value={value}
              onChangeText={onChange}
              placeholder="e.g. PUC, B.Sc, B.Com, Engineering"
              error={formState.errors.course?.message}
              required
            />
          )}
        />

        {/* Current Course Year */}
        <Controller
          control={control}
          name="courseYear"
          render={({ field: { onChange, value } }) => (
            <ModalSelectField
              label="Current Course Year"
              value={value}
              onChange={(val) => onChange(String(val))}
              options={COURSE_YEAR_OPTIONS}
              placeholder="Select Year"
              error={formState.errors.courseYear?.message}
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
              placeholder="e.g. Science, Commerce, Arts, Computer Science"
              error={formState.errors.courseStream?.message}
              required
            />
          )}
        />

        {/* College Name */}
        <Controller
          control={control}
          name="collegeName"
          render={({ field: { onChange, value } }) => (
            <VPInputField
              label="College Name"
              value={value}
              onChangeText={onChange}
              placeholder="Enter full college name"
              error={formState.errors.collegeName?.message}
              required
            />
          )}
        />

        {/* College Contact Number */}
        <Controller
          control={control}
          name="collegeContact"
          render={({ field: { onChange, value } }) => (
            <VPInputField
              label="College Contact Number"
              value={value}
              onChangeText={onChange}
              placeholder="10-digit college phone number"
              keyboardType="phone-pad"
              maxLength={10}
              error={formState.errors.collegeContact?.message}
              required
            />
          )}
        />

        {/* College Type Radio */}
        <View style={styles.radioGroupContainer}>
          <Text style={styles.radioGroupLabel}>
            College Type <Text style={styles.requiredStar}>*</Text>
          </Text>
          <Controller
            control={control}
            name="collegeType"
            render={({ field: { onChange, value } }) => (
              <View style={styles.radioRow}>
                {COLLEGE_TYPE_OPTIONS.map((opt) => (
                  <TouchableOpacity
                    key={opt}
                    style={styles.radioButton}
                    onPress={() => onChange(opt)}
                    activeOpacity={0.7}
                  >
                    <Ionicons
                      name={value === opt ? 'radio-button-on' : 'radio-button-off'}
                      size={20}
                      color={value === opt ? colors.primary : colors.textSecondary}
                    />
                    <Text style={styles.radioText}>{opt}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          />
          {formState.errors.collegeType?.message && (
            <Text style={styles.errorText}>{formState.errors.collegeType?.message}</Text>
          )}
        </View>

        {/* Expected College Fees */}
        <Controller
          control={control}
          name="collegeFees"
          render={({ field: { onChange, value } }) => (
            <DecimalInputField
              label="Expected College Fees"
              value={value}
              onChangeValue={onChange}
              placeholder="Enter fees in ₹"
              error={formState.errors.collegeFees?.message}
              required
            />
          )}
        />

        {/* Total Educational Expenses */}
        <Controller
          control={control}
          name="totalExpenses"
          render={({ field: { onChange, value } }) => (
            <DecimalInputField
              label="Total Educational Expenses for the Year (Expected)"
              value={value}
              onChangeValue={onChange}
              placeholder="Enter total expenses in ₹"
              error={formState.errors.totalExpenses?.message}
              required
            />
          )}
        />

        {/* Achievements */}
        <Controller
          control={control}
          name="achievements"
          render={({ field: { onChange, value } }) => (
            <VPInputField
              label="Achievements"
              value={value}
              onChangeText={onChange}
              placeholder="Any academic, sports, or other achievements"
              multiline
              numberOfLines={3}
              error={formState.errors.achievements?.message}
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
  radioGroupContainer: {
    marginVertical: spacing.sm,
  },
  radioGroupLabel: {
    fontSize: typography.body,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  requiredStar: {
    color: colors.error,
  },
  radioRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
    marginTop: 4,
  },
  radioButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minHeight: platform.button.md.minHeight,
  },
  radioText: {
    fontSize: typography.body,
    color: colors.textPrimary,
  },
  errorText: {
    color: colors.error,
    fontSize: typography.small,
    marginTop: 4,
  },
}));
