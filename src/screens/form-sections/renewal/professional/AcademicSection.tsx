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
  RenewalProfessionalAcademicFormValues,
  renewalProfessionalAcademicSchema,
} from '@/validation/renewalProfessionalSchemas';
import { withInterFontStyles } from '@/theme/interFont';

const YEAR_OPTIONS = [1, 2, 3, 4] as const;

const COLLEGE_TYPE_OPTIONS: Option<string>[] = [
  { value: 'Government', label: 'Government' },
  { value: 'Aided', label: 'Aided' },
  { value: 'Private', label: 'Private' },
];

export default function RenewalProfessionalAcademicSection({ navigation }: any) {
  const { formData, updateSectionData, markStepComplete, updateValidationState } =
    useFormEngineStore();

  const savedData = (formData as any)?.academic || {};

  const { control, handleSubmit, formState, watch } =
    useForm<RenewalProfessionalAcademicFormValues>({
      resolver: zodResolver(renewalProfessionalAcademicSchema),
      defaultValues: {
        studentAchievement: savedData.studentAchievement || '',
        latestResultPercentage: savedData.latestResultPercentage ?? (null as any),
        totalScholarshipAmount: savedData.totalScholarshipAmount ?? (null as any),
        donorName: savedData.donorName || '',
        lettersWrittenToDonor: savedData.lettersWrittenToDonor ?? (null as any),
        courseStudyingApplying: savedData.courseStudyingApplying || '',
        currentCourseYear: savedData.currentCourseYear ?? 1,
        courseStream: savedData.courseStream || '',
        collegeName: savedData.collegeName || '',
        collegeContactNumber: savedData.collegeContactNumber || '',
        collegeType: savedData.collegeType || 'Government',
        expectedCollegeFees: savedData.expectedCollegeFees ?? (null as any),
        totalEducationalExpenses: savedData.totalEducationalExpenses ?? (null as any),
      },
      mode: 'onChange',
    });

  const isStepValid = useStepValidity(renewalProfessionalAcademicSchema, watch);

  const onSubmit = (data: RenewalProfessionalAcademicFormValues) => {
    updateSectionData('academic', data);
    updateValidationState('academic', { isValid: true, data });
    markStepComplete(2);
    navigation.navigate('bank');
  };

  const onInvalid = () => {
    Alert.alert('Missing Required Details', 'Please fill all details marked with * before proceeding.');
  };

  return (
    <FormScreenLayout
      title="Academic Details"
      step={2}
      totalSteps={6}
      onBack={navigation.goBack}
      onNext={handleSubmit(onSubmit, onInvalid)}
      nextDisabled={!isStepValid}
      nextLabel="Save & Continue"
    >
      <FormSectionHeader
        icon="school"
        title="Section 2: Academic Details"
        subtitle="Performance, achievements & college details"
        showRequired
      />

      <FormCard>
        {/* Student Achievement */}
        <Controller
          control={control}
          name="studentAchievement"
          render={({ field: { onChange, value } }) => (
            <VPInputField
              label="Student Achievement (Academic, curricular activity participation, internship and placement updates)"
              value={value}
              onChangeText={onChange}
              placeholder="Mention achievements, internships, placements, or curricular participation"
              multiline
              numberOfLines={3}
              error={formState.errors.studentAchievement?.message}
              required
            />
          )}
        />

        {/* Latest Result / Semester Result (%) */}
        <Controller
          control={control}
          name="latestResultPercentage"
          render={({ field: { onChange, value } }) => (
            <DecimalInputField
              label="Latest Result / Semester Result (%)"
              value={value}
              onChangeValue={onChange}
              placeholder="e.g. 85.5"
              error={formState.errors.latestResultPercentage?.message}
              required
            />
          )}
        />

        {/* Total Scholarship Amount */}
        <Controller
          control={control}
          name="totalScholarshipAmount"
          render={({ field: { onChange, value } }) => (
            <DecimalInputField
              label="Total Scholarship Amount"
              value={value}
              onChangeValue={onChange}
              placeholder="Scholarship amount received in ₹"
              error={formState.errors.totalScholarshipAmount?.message}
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

        {/* Letters Written to Donor */}
        <Controller
          control={control}
          name="lettersWrittenToDonor"
          render={({ field: { onChange, value } }) => (
            <DecimalInputField
              label="How Many Letters You Wrote to Donor in Last Year"
              value={value}
              onChangeValue={onChange}
              placeholder="e.g. 2"
              error={formState.errors.lettersWrittenToDonor?.message}
              required
            />
          )}
        />

        {/* Course Studying / Applying */}
        <Controller
          control={control}
          name="courseStudyingApplying"
          render={({ field: { onChange, value } }) => (
            <VPInputField
              label="Course Studying / Applying"
              value={value}
              onChangeText={onChange}
              placeholder="e.g. B.E, B.Tech, MBBS, B.Arch"
              error={formState.errors.courseStudyingApplying?.message}
              required
            />
          )}
        />

        {/* Current Course Year Radio */}
        <View style={styles.radioGroupContainer}>
          <Text style={styles.radioGroupLabel}>
            Current Course Year <Text style={styles.requiredStar}>*</Text>
          </Text>
          <Controller
            control={control}
            name="currentCourseYear"
            render={({ field: { onChange, value } }) => (
              <View style={styles.radioRow}>
                {YEAR_OPTIONS.map((year) => (
                  <TouchableOpacity
                    key={year}
                    style={styles.radioButton}
                    onPress={() => onChange(year)}
                    activeOpacity={0.7}
                  >
                    <Ionicons
                      name={value === year ? 'radio-button-on' : 'radio-button-off'}
                      size={20}
                      color={value === year ? colors.primary : colors.textSecondary}
                    />
                    <Text style={styles.radioText}>{year}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          />
          {formState.errors.currentCourseYear?.message && (
            <Text style={styles.errorText}>{formState.errors.currentCourseYear?.message}</Text>
          )}
        </View>

        {/* Course Stream */}
        <Controller
          control={control}
          name="courseStream"
          render={({ field: { onChange, value } }) => (
            <VPInputField
              label="Course Stream"
              value={value}
              onChangeText={onChange}
              placeholder="e.g. Computer Science, Mechanical, Civil"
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
          name="collegeContactNumber"
          render={({ field: { onChange, value } }) => (
            <VPInputField
              label="College Contact Number"
              value={value}
              onChangeText={onChange}
              placeholder="10-digit college phone number"
              keyboardType="phone-pad"
              maxLength={10}
              error={formState.errors.collegeContactNumber?.message}
              required
            />
          )}
        />

        {/* College Type */}
        <Controller
          control={control}
          name="collegeType"
          render={({ field: { onChange, value } }) => (
            <ModalSelectField
              label="College Type"
              value={value}
              onChange={(val) => onChange(String(val))}
              options={COLLEGE_TYPE_OPTIONS}
              placeholder="Select College Type"
              error={formState.errors.collegeType?.message}
              required
            />
          )}
        />

        {/* Expected College Fees */}
        <Controller
          control={control}
          name="expectedCollegeFees"
          render={({ field: { onChange, value } }) => (
            <DecimalInputField
              label="Expected College Fees"
              value={value}
              onChangeValue={onChange}
              placeholder="Enter fees in ₹"
              error={formState.errors.expectedCollegeFees?.message}
              required
            />
          )}
        />

        {/* Total Educational Expenses for the Year (Expected) */}
        <Controller
          control={control}
          name="totalEducationalExpenses"
          render={({ field: { onChange, value } }) => (
            <DecimalInputField
              label="Total Educational Expenses for the Year (Expected)"
              value={value}
              onChangeValue={onChange}
              placeholder="Enter total expenses in ₹"
              error={formState.errors.totalEducationalExpenses?.message}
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
    gap: spacing.lg,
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
