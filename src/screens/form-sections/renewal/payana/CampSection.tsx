import { Ionicons } from '@expo/vector-icons';
import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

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
import { radius } from '@/theme/radius';
import {
  RenewalPayanaCampFormValues,
  renewalPayanaCampSchema,
} from '@/validation/renewalPayanaSchemas';
import { withInterFontStyles } from '@/theme/interFont';

const YES_NO_OPTIONS = ['Yes', 'No'] as const;

const CAMP_COUNT_OPTIONS: Option<number>[] = [
  { value: 1, label: '1' },
  { value: 2, label: '2' },
  { value: 3, label: '3' },
  { value: 4, label: '4' },
  { value: 5, label: '5+' },
];

export default function RenewalPayanaCampSection({ navigation }: any) {
  const { formData, updateSectionData, markStepComplete, updateValidationState } =
    useFormEngineStore();

  const savedData = (formData as any)?.camp || {};

  const { control, handleSubmit, watch } =
    useForm<RenewalPayanaCampFormValues>({
      resolver: zodResolver(renewalPayanaCampSchema),
      defaultValues: {
        invitedToCamp: savedData.invitedToCamp || 'No',
        attendedCamp: savedData.attendedCamp || 'No',
        campCount: savedData.campCount !== undefined ? Number(savedData.campCount) : 0,
        campPlace: savedData.campPlace || '',
        vdssAttended: savedData.vdssAttended || 'No',
        vdss_Topics: savedData.vdss_Topics || '',
      },
      mode: 'onChange',
    });

  const attendedCamp = watch('attendedCamp');
  const vdssAttended = watch('vdssAttended');
  const isStepValid = useStepValidity(renewalPayanaCampSchema, watch);

  const onSubmit = (data: RenewalPayanaCampFormValues) => {
    updateSectionData('camp', data);
    updateValidationState('camp', { isValid: true, data });
    markStepComplete(4);
    navigation.navigate('bank');
  };

  const onInvalid = () => {
    Alert.alert('Missing Required Details', 'Please fill all details marked with * before proceeding.');
  };

  return (
    <FormScreenLayout
      title="Bridge Camp & Activities"
      step={4}
      totalSteps={7}
      onBack={navigation.goBack}
      onNext={handleSubmit(onSubmit, onInvalid)}
      nextDisabled={!isStepValid}
      nextLabel="Save & Continue"
    >
      <FormSectionHeader
        icon="people"
        title="Residential Bridge Camp Details"
        subtitle="Bridge camp and VDSS session participation"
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
        </View>

        {/* If attended camp: campCount and campPlace */}
        {attendedCamp === 'Yes' && (
          <>
            <Controller
              control={control}
              name="campCount"
              render={({ field: { onChange, value }, fieldState: { error } }) => (
                <ModalSelectField
                  label="If attended, how many camps did you attend? *"
                  placeholder="Select count"
                  options={CAMP_COUNT_OPTIONS}
                  value={value || undefined}
                  onChange={onChange}
                  error={error?.message}
                />
              )}
            />

            <Controller
              control={control}
              name="campPlace"
              render={({ field: { onChange, value }, fieldState: { error } }) => (
                <VPInputField
                  label="Place where the camp was held *"
                  placeholder="Enter place of camp"
                  value={value}
                  onChangeText={onChange}
                  error={error?.message}
                />
              )}
            />
          </>
        )}

        {/* Have you attended VDSS sessions? */}
        <View style={styles.radioGroupContainer}>
          <Text style={styles.radioGroupLabel}>
            Have you attended VDSS sessions (Online / In Person)? <Text style={styles.requiredStar}>*</Text>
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

        {/* If VDSS attended: vdss_Topics */}
        {vdssAttended === 'Yes' && (
          <Controller
            control={control}
            name="vdss_Topics"
            render={({ field: { onChange, value }, fieldState: { error } }) => (
              <VPInputField
                label="If Yes, Which topics did you attend? *"
                placeholder="List topics covered in VDSS sessions"
                value={value}
                onChangeText={onChange}
                multiline
                numberOfLines={3}
                error={error?.message}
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
    marginBottom: spacing.md,
  },
  radioGroupLabel: {
    fontSize: typography.body,
    fontWeight: '500',
    color: '#374151',
    marginBottom: 8,
  },
  requiredStar: {
    color: colors.error,
  },
  radioRow: {
    flexDirection: 'row',
    gap: spacing.lg,
  },
  radioButton: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: platform.button.md.minHeight,
    paddingHorizontal: 12,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    backgroundColor: '#f9fafb',
  },
  radioText: {
    fontSize: typography.body,
    color: '#374151',
    marginLeft: 8,
  },
}));
