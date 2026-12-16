import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Alert, StyleSheet, View } from 'react-native';

import { getPayanaDropdowns } from '@/api/forms/payanaApi';
import FormCard from '@/components/common/FormCard';
import FormSectionHeader from '@/components/common/FormSectionHeader';
import ModalSelectField, { Option } from '@/components/common/ModalSelectField';
import VPDatePickerField from '@/components/common/VPDatePickerField';
import VPInputField from '@/components/common/VPInputField';
import FormScreenLayout from '@/components/layout/FormScreenLayout';
import { useStepValidity } from '@/hooks/useStepValidity';
import { useFormEngineStore } from '@/store/useFormEngineStore';
import { resolveAlternatePhoneError } from '@/utils/phoneInput';
import { spacing } from '@/theme/spacing';
import {
  payanaUnifiedPersonalSchema,
  PayanaUnifiedPersonalFormValues,
} from '@/validation/payanaSchemas';

export default function PayanaPersonalSection({ navigation }: any) {
  const {
    updateSectionData,
    markStepComplete,
    updateValidationState,
    formData,
  } = useFormEngineStore();

  const [districtOptions, setDistrictOptions] = useState<Option<number>[]>([]);
  const [placeOptions, setPlaceOptions] = useState<Option<number>[]>([]);

  useEffect(() => {
    async function loadDropdowns() {
      const response = await getPayanaDropdowns();
      if (response.success && response.data) {
        setDistrictOptions(
          response.data.districts?.map((d: any) => ({
            value: Number(d.value),
            label: d.label,
          })) || []
        );

        const places =
          response.data.areaTypes?.map((p: any) => ({
            value: Number(p.value),
            label: p.label,
          })) ||
          response.data.places?.map((p: any) => ({
            value: Number(p.value),
            label: p.label,
          })) ||
          [];

        setPlaceOptions(
          places.length > 0
            ? places
            : [
                { value: 1, label: 'Urban' },
                { value: 2, label: 'Rural' },
                { value: 3, label: 'Semi Urban' },
              ]
        );
      }
    }
    loadDropdowns();
  }, []);

  const existingPersonal = (formData as any).personal ?? {};
  const existingContact = (formData as any).contact ?? {};
  const existingAddress = (formData as any).address ?? {};

  const { control, handleSubmit, formState, watch } = useForm<PayanaUnifiedPersonalFormValues>({
    defaultValues: {
      studentName: existingPersonal.studentName ?? '',
      dateOfBirth: existingPersonal.dateOfBirth ?? '',
      contactNumber: existingContact.contactNumber ?? existingPersonal.contactNumber ?? '',
      alternateNumber: existingContact.alternateNumber ?? existingPersonal.alternateNumber ?? '',
      email: existingContact.email ?? existingPersonal.email ?? '',
      placeID: existingAddress.placeID ?? existingPersonal.placeID ?? 0,
      residentialAddress: existingAddress.residentialAddress ?? existingPersonal.residentialAddress ?? '',
      currentAddress: existingAddress.currentAddress ?? existingPersonal.currentAddress ?? '',
      districtID: existingAddress.districtID ?? existingPersonal.districtID ?? 0,
      taluka: existingAddress.taluka ?? existingPersonal.taluka ?? '',
      pincode: existingAddress.pincode ?? existingPersonal.pincode ?? '',
    },
    resolver: zodResolver(payanaUnifiedPersonalSchema),
    mode: 'onChange',
  });

  const onSubmit = (data: PayanaUnifiedPersonalFormValues) => {
    updateSectionData('personal', data);
    // Also mirror to legacy contact and address keys for full store consistency
    updateSectionData('contact', {
      contactNumber: data.contactNumber,
      alternateNumber: data.alternateNumber,
      email: data.email,
    });
    updateSectionData('address', {
      residentialAddress: data.residentialAddress,
      currentAddress: data.currentAddress,
      districtID: data.districtID,
      taluka: data.taluka,
      pincode: data.pincode,
      placeID: data.placeID,
    });

    updateValidationState('personal', { isValid: true, data });
    markStepComplete(1);
    navigation.navigate('family');
  };

  const isStepValid = useStepValidity(payanaUnifiedPersonalSchema, watch);

  const onInvalid = () => {
    Alert.alert('Missing Required Details', 'Please fill all details marked with * before proceeding.');
  };

  return (
    <FormScreenLayout
      title="Student Details"
      step={1}
      totalSteps={7}
      onBack={navigation.goBack}
      onNext={handleSubmit(onSubmit, onInvalid)}
      nextDisabled={!isStepValid}
    >
      <FormSectionHeader
        icon="person"
        title="Student Details"
        subtitle="Fields marked with * are required"
        showRequired
      />

      <FormCard>
        {/* Student Name */}
        <Controller
          control={control}
          name="studentName"
          render={({ field: { onChange, value } }) => (
            <VPInputField
              label="Student Name"
              value={value}
              onChangeText={onChange}
              placeholder="Enter student full name"
              error={formState.errors.studentName?.message}
              required
            />
          )}
        />

        {/* Date of Birth */}
        <Controller
          control={control}
          name="dateOfBirth"
          render={({ field: { onChange, value } }) => (
            <VPDatePickerField
              label="Date of Birth"
              value={value}
              onChange={onChange}
              error={formState.errors.dateOfBirth?.message}
              required
            />
          )}
        />

        {/* Primary WhatsApp Number */}
        <Controller
          control={control}
          name="contactNumber"
          render={({ field: { onChange, value } }) => (
            <VPInputField
              label="Primary WhatsApp Number"
              value={value}
              onChangeText={onChange}
              placeholder="10-digit mobile number"
              keyboardType="phone-pad"
              maxLength={10}
              error={formState.errors.contactNumber?.message}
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
              value={value}
              onChangeText={onChange}
              placeholder="10-digit alternate number"
              keyboardType="phone-pad"
              maxLength={10}
              error={resolveAlternatePhoneError(
                watch('contactNumber'),
                value,
                formState.errors.alternateNumber?.message
              )}
              required
            />
          )}
        />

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

        {/* Place */}
        <Controller
          control={control}
          name="placeID"
          render={({ field: { onChange, value } }) => (
            <ModalSelectField
              label="Place"
              value={value}
              onChange={(val: any) => onChange(Number(val))}
              options={placeOptions}
              placeholder="Select place"
              error={formState.errors.placeID?.message}
              required
            />
          )}
        />

        {/* Residential Address */}
        <Controller
          control={control}
          name="residentialAddress"
          render={({ field: { onChange, value } }) => (
            <VPInputField
              label="Residential Address"
              value={value}
              onChangeText={onChange}
              placeholder="Enter full residential address"
              multiline
              numberOfLines={3}
              error={formState.errors.residentialAddress?.message}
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
              placeholder="Enter current address"
              multiline
              numberOfLines={3}
              error={formState.errors.currentAddress?.message}
              required
            />
          )}
        />

        {/* District */}
        <Controller
          control={control}
          name="districtID"
          render={({ field: { onChange, value } }) => (
            <ModalSelectField
              label="District"
              value={value}
              onChange={(val: any) => onChange(Number(val))}
              options={districtOptions}
              placeholder="Select district"
              error={formState.errors.districtID?.message}
              required
            />
          )}
        />

        {/* Taluka */}
        <Controller
          control={control}
          name="taluka"
          render={({ field: { onChange, value } }) => (
            <VPInputField
              label="Taluka"
              value={value}
              onChangeText={onChange}
              placeholder="Enter taluka"
              error={formState.errors.taluka?.message}
              required
            />
          )}
        />

        {/* Pin Code */}
        <Controller
          control={control}
          name="pincode"
          render={({ field: { onChange, value } }) => (
            <VPInputField
              label="Pin Code"
              value={value}
              onChangeText={onChange}
              placeholder="6-digit pincode"
              keyboardType="number-pad"
              maxLength={6}
              error={formState.errors.pincode?.message}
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
