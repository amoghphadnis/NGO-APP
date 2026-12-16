import { Ionicons } from '@expo/vector-icons';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { getRenewalPucDropdowns } from '@/api/forms/renewalPucApi';
import FormCard from '@/components/common/FormCard';
import FormSectionHeader from '@/components/common/FormSectionHeader';
import ModalSelectField, { Option } from '@/components/common/ModalSelectField';
import VPDatePickerField from '@/components/common/VPDatePickerField';
import VPInputField from '@/components/common/VPInputField';
import FormScreenLayout from '@/components/layout/FormScreenLayout';
import { useStepValidity } from '@/hooks/useStepValidity';
import { useFormEngineStore } from '@/store/useFormEngineStore';
import { resolveAlternatePhoneError } from '@/utils/phoneInput';
import { colors } from '@/theme/colors';
import { platform } from '@/theme/platform';
import { spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';
import {
  RenewalPucStudentFormValues,
  renewalPucStudentSchema,
} from '@/validation/renewalPucSchemas';
import { withInterFontStyles } from '@/theme/interFont';

const GENDER_OPTIONS = ['Female', 'Male'] as const;

export default function RenewalPucPersonalSection({ navigation }: any) {
  const { formData, updateSectionData, markStepComplete, updateValidationState } =
    useFormEngineStore();

  const savedData = (formData as any)?.personal || {};

  const [districtOptions, setDistrictOptions] = useState<Option<number>[]>([]);

  const { control, handleSubmit, formState, watch, setValue } =
    useForm<RenewalPucStudentFormValues>({
      resolver: zodResolver(renewalPucStudentSchema),
      defaultValues: {
        email: savedData.email || '',
        applicantName: savedData.applicantName || '',
        vpid: savedData.vpid || '',
        whatsApp: savedData.whatsApp || '',
        alternateNumber: savedData.alternateNumber || '',
        district: savedData.district || 0,
        otherDistrict: savedData.otherDistrict || '',
        taluk: savedData.taluk || '',
        gender: savedData.gender || 'Female',
        address: savedData.address || '',
        currentAddress: savedData.currentAddress || '',
        dob: savedData.dob || '',
      },
      mode: 'onChange',
    });

  const selectedDistrict = watch('district');
  const isOtherDistrict = selectedDistrict === 99;
  const isStepValid = useStepValidity(renewalPucStudentSchema, watch);

  useEffect(() => {
    async function loadDistricts() {
      const response = await getRenewalPucDropdowns();
      if (response.success && response.data?.districts) {
        setDistrictOptions(
          response.data.districts.map((d: any) => ({
            value: Number(d.value),
            label: d.label,
          }))
        );
      } else {
        setDistrictOptions([
          { value: 1, label: 'Dharwad' },
          { value: 2, label: 'Belagavi' },
          { value: 3, label: 'Bagalkot' },
          { value: 4, label: 'Vijayapura' },
          { value: 5, label: 'Gadag' },
          { value: 6, label: 'Haveri' },
          { value: 7, label: 'Uttara Kannada' },
          { value: 8, label: 'Shivamogga' },
          { value: 99, label: 'Other District' },
        ]);
      }
    }
    loadDistricts();
  }, []);

  const onSubmit = (data: RenewalPucStudentFormValues) => {
    updateSectionData('personal', data);
    updateValidationState('personal', { isValid: true, data });
    markStepComplete(1);
    navigation.navigate('academic');
  };

  const onInvalid = () => {
    Alert.alert('Missing Required Details', 'Please fill all details marked with * before proceeding.');
  };

  return (
    <FormScreenLayout
      title="Student's Information"
      step={1}
      totalSteps={7}
      onBack={navigation.goBack}
      onNext={handleSubmit(onSubmit, onInvalid)}
      nextDisabled={!isStepValid}
      nextLabel="Save & Continue"
    >
      <FormSectionHeader
        icon="person"
        title="Section 1: Student's Information"
        subtitle="Basic personal & contact details"
        showRequired
      />

      <FormCard>
        {/* Email */}
        <Controller
          control={control}
          name="email"
          render={({ field: { onChange, value } }) => (
            <VPInputField
              label="Email"
              value={value}
              onChangeText={onChange}
              placeholder="example@mail.com"
              keyboardType="email-address"
              autoCapitalize="none"
              error={formState.errors.email?.message}
              required
            />
          )}
        />

        {/* Student Name */}
        <Controller
          control={control}
          name="applicantName"
          render={({ field: { onChange, value } }) => (
            <VPInputField
              label="Student Name"
              value={value}
              onChangeText={onChange}
              placeholder="Full name as per records"
              error={formState.errors.applicantName?.message}
              required
            />
          )}
        />

        {/* VP ID Number */}
        <Controller
          control={control}
          name="vpid"
          render={({ field: { onChange, value } }) => (
            <VPInputField
              label="VP ID Number"
              value={value}
              onChangeText={onChange}
              placeholder="e.g. VP12345"
              autoCapitalize="characters"
              error={formState.errors.vpid?.message}
              required
            />
          )}
        />

        {/* Contact Number WhatsApp */}
        <Controller
          control={control}
          name="whatsApp"
          render={({ field: { onChange, value } }) => (
            <VPInputField
              label="Contact Number (WhatsApp Number)"
              value={value}
              onChangeText={onChange}
              placeholder="10-digit mobile number"
              keyboardType="phone-pad"
              maxLength={10}
              error={formState.errors.whatsApp?.message}
              required
            />
          )}
        />

        {/* Alternate Number */}
        <Controller
          control={control}
          name="alternateNumber"
          render={({ field: { onChange, value } }) => (
            <VPInputField
              label="Alternate Number"
              value={value ?? ''}
              onChangeText={onChange}
              placeholder="Alternate contact number"
              keyboardType="phone-pad"
              maxLength={10}
              error={resolveAlternatePhoneError(
                watch('whatsApp'),
                value,
                formState.errors.alternateNumber?.message
              )}
            />
          )}
        />

        {/* District */}
        <Controller
          control={control}
          name="district"
          render={({ field: { onChange, value } }) => (
            <ModalSelectField
              label="District"
              value={value}
              onChange={(val) => onChange(Number(val))}
              options={districtOptions}
              placeholder="Select District"
              error={formState.errors.district?.message}
              required
            />
          )}
        />

        {/* Other District */}
        {isOtherDistrict && (
          <Controller
            control={control}
            name="otherDistrict"
            render={({ field: { onChange, value } }) => (
              <VPInputField
                label="Other District Name"
                value={value ?? ''}
                onChangeText={onChange}
                placeholder="Enter district name"
                error={formState.errors.otherDistrict?.message}
                required
              />
            )}
          />
        )}

        {/* Taluk */}
        <Controller
          control={control}
          name="taluk"
          render={({ field: { onChange, value } }) => (
            <VPInputField
              label="Taluk"
              value={value}
              onChangeText={onChange}
              placeholder="Enter taluk"
              error={formState.errors.taluk?.message}
              required
            />
          )}
        />

        {/* Gender */}
        <View style={styles.radioGroupContainer}>
          <Text style={styles.radioGroupLabel}>
            Gender <Text style={styles.requiredStar}>*</Text>
          </Text>
          <Controller
            control={control}
            name="gender"
            render={({ field: { onChange, value } }) => (
              <View style={styles.radioRow}>
                {GENDER_OPTIONS.map((opt) => (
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
          {formState.errors.gender?.message && (
            <Text style={styles.errorText}>{formState.errors.gender?.message}</Text>
          )}
        </View>

        {/* Residential Address */}
        <Controller
          control={control}
          name="address"
          render={({ field: { onChange, value } }) => (
            <VPInputField
              label="Residential Address"
              value={value}
              onChangeText={onChange}
              placeholder="Enter full permanent address"
              multiline
              numberOfLines={3}
              error={formState.errors.address?.message}
              required
            />
          )}
        />

        {/* Current Address */}
        <Controller
          control={control}
          name="currentAddress"
          render={({ field: { onChange, value } }) => (
            <VPInputField
              label="Current Address"
              value={value}
              onChangeText={onChange}
              placeholder="Enter current stay address"
              multiline
              numberOfLines={3}
              error={formState.errors.currentAddress?.message}
              required
            />
          )}
        />

        {/* Date of Birth */}
        <Controller
          control={control}
          name="dob"
          render={({ field: { onChange, value } }) => (
            <VPDatePickerField
              label="Date of Birth"
              value={value}
              onChange={onChange}
              error={formState.errors.dob?.message}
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
