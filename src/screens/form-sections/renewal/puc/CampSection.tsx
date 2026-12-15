import { Ionicons } from '@expo/vector-icons';
import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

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
  RenewalPucCampFormValues,
  renewalPucCampSchema,
} from '@/validation/renewalPucSchemas';
import { withInterFontStyles } from '@/theme/interFont';

const YES_NO_OPTIONS = ['Yes', 'No'] as const;

const CAMP_COUNT_OPTIONS: Option<number>[] = [
  { value: 1, label: '1' },
  { value: 2, label: '2' },
  { value: 3, label: '3' },
  { value: 4, label: '4' },
  { value: 5, label: '5+' },
];

export default function RenewalPucCampSection({ navigation }: any) {
  const { formData, updateSectionData, markStepComplete, updateValidationState } =
    useFormEngineStore();

  const savedData = (formData as any)?.camp || {};

  const { control, handleSubmit, formState, watch } =
    useForm<RenewalPucCampFormValues>({
      resolver: zodResolver(renewalPucCampSchema),
      defaultValues: {
        invitedToCamp: savedData.invitedToCamp || 'No',
        attendedCamp: savedData.attendedCamp || 'No',
        campCount: savedData.campCount ?? 0,
        campPlace: savedData.campPlace || '',
        campDate: savedData.campDate || '',
        vdssAttended: savedData.vdssAttended || 'No',
        vdss_Topics: savedData.vdss_Topics || '',
      },
      mode: 'onChange',
    });

  const attendedCamp = watch('attendedCamp');
  const vdssAttended = watch('vdssAttended');
  const isStepValid = useStepValidity(renewalPucCampSchema, watch);

  const onSubmit = (data: RenewalPucCampFormValues) => {
    updateSectionData('camp', data);
    updateValidationState('camp', { isValid: true, data });
    markStepComplete(3);
    navigation.navigate('bank');
  };

  return (
    <FormScreenLayout
      title="Bridge Camp & Activities"
      step={3}
      totalSteps={7}
      onBack={navigation.goBack}
      onNext={handleSubmit(onSubmit)}
      nextDisabled={!isStepValid}
      nextLabel="Save & Continue"
    >
      <FormSectionHeader
        icon="people"
        title="Residential Bridge Camp Details"
        subtitle="Bridge camp and VDSS session participation"
        showRequired
      />

      <FormCard>
        {/* Have you been invited to the camp? */}
        <View style={styles.radioGroupContainer}>
          <Text style={styles.radioGroupLabel}>
            Have you been invited to the camp? <Text style={styles.requiredStar}>*</Text>
          </Text>
          <Controller
            control={control}
            name="invitedToCamp"
            render={({ field: { onChange, value } }) => (
              <View style={styles.radioRow}>
                {YES_NO_OPTIONS.map((opt) => (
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
          {formState.errors.invitedToCamp?.message && (
            <Text style={styles.errorText}>{formState.errors.invitedToCamp?.message}</Text>
          )}
        </View>

        {/* Have you attended the camp? */}
        <View style={styles.radioGroupContainer}>
          <Text style={styles.radioGroupLabel}>
            Have you attended the camp? <Text style={styles.requiredStar}>*</Text>
          </Text>
          <Controller
            control={control}
            name="attendedCamp"
            render={({ field: { onChange, value } }) => (
              <View style={styles.radioRow}>
                {YES_NO_OPTIONS.map((opt) => (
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
          {formState.errors.attendedCamp?.message && (
            <Text style={styles.errorText}>{formState.errors.attendedCamp?.message}</Text>
          )}
        </View>

        {/* If attended: Camp count */}
        {attendedCamp === 'Yes' && (
          <>
            <Controller
              control={control}
              name="campCount"
              render={({ field: { onChange, value } }) => (
                <ModalSelectField
                  label="If attended: How many residential camps did you attend?"
                  value={value ?? undefined}
                  onChange={(val) => onChange(Number(val))}
                  options={CAMP_COUNT_OPTIONS}
                  placeholder="Select camp count"
                  error={formState.errors.campCount?.message}
                />
              )}
            />

            {/* Camp place */}
            <Controller
              control={control}
              name="campPlace"
              render={({ field: { onChange, value } }) => (
                <VPInputField
                  label="Place where the camp was held"
                  value={value ?? ''}
                  onChangeText={onChange}
                  placeholder="e.g. Dharwad, Belagavi"
                  error={formState.errors.campPlace?.message}
                />
              )}
            />
          </>
        )}

        {/* Have you attended VDSS sessions? */}
        <View style={styles.radioGroupContainer}>
          <Text style={styles.radioGroupLabel}>
            Have you attended VDSS sessions (Zoom/Google Meet)?
          </Text>
          <Controller
            control={control}
            name="vdssAttended"
            render={({ field: { onChange, value } }) => (
              <View style={styles.radioRow}>
                {YES_NO_OPTIONS.map((opt) => (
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
        </View>

        {/* VDSS Topics */}
        {vdssAttended === 'Yes' && (
          <Controller
            control={control}
            name="vdss_Topics"
            render={({ field: { onChange, value } }) => (
              <VPInputField
                label="If yes, which topics did you attend?"
                value={value ?? ''}
                onChangeText={onChange}
                placeholder="Mention the topics discussed"
                multiline
                numberOfLines={2}
                error={formState.errors.vdss_Topics?.message}
              />
            )}
          />
        )}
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
