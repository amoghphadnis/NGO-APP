import ModalSelectField, { Option } from '@/components/common/ModalSelectField';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Alert, StyleSheet } from 'react-native';

import { getProfessionalFormat11Dropdowns } from '@/api/forms/professionalFormat11Api';
import FormCard from '@/components/common/FormCard';
import FormSectionHeader from '@/components/common/FormSectionHeader';
import VPDatePickerField from '@/components/common/VPDatePickerField';
import VPInputField from '@/components/common/VPInputField';
import FormScreenLayout from '@/components/layout/FormScreenLayout';
import { useStepValidity } from '@/hooks/useStepValidity';
import { resolveAlternatePhoneError } from '@/utils/phoneInput';
import { professionalFormat11PersonalDetailsSchema } from '@/forms/professionalFormat11/validation';
import { useFormEngineStore } from '@/store/useFormEngineStore';

export default function ProfessionalFormat11PersonalSection({ navigation }: any) {
  const {
    updateSectionData,
    markStepComplete,
    updateValidationState,
    formData,
  } = useFormEngineStore();

  const [genderOptions, setGenderOptions] = useState<Option<number>[]>([]);
  const [casteOptions, setCasteOptions] = useState<Option<number>[]>([]);
  const [districtOptions, setDistrictOptions] = useState<Option<number>[]>([]);
  const [placeOptions, setPlaceOptions] = useState<Option<number>[]>([]);

  useEffect(() => {
    async function loadDropdowns() {
      const response = await getProfessionalFormat11Dropdowns();
      if (response.success && response.data) {
        setGenderOptions(
          response.data.genders?.map((g: any) => ({
            value: Number(g.value),
            label: g.label,
          })) || []
        );
        setCasteOptions(
          response.data.castes?.map((c: any) => ({
            value: Number(c.value),
            label: c.label,
          })) || []
        );
        setDistrictOptions(
          response.data.districts?.map((d: any) => ({
            value: Number(d.value),
            label: d.label,
          })) || []
        );
        const places =
          response.data.places?.map((p: any) => ({
            value: Number(p.value),
            label: p.label,
          })) || [];
        setPlaceOptions(
          places.length > 0
            ? places
            : [
                { value: 1, label: 'Rural' },
                { value: 2, label: 'Urban' },
                { value: 3, label: 'Semi_Urban' },
              ]
        );
      } else {
        setGenderOptions([
          { value: 1, label: 'Male' },
          { value: 2, label: 'Female' },
        ]);
        setCasteOptions([
          { value: 1, label: 'GM' },
          { value: 2, label: 'OBC' },
          { value: 3, label: 'SC' },
          { value: 4, label: 'ST' },
          { value: 5, label: 'Minority' },
        ]);
        setPlaceOptions([
          { value: 1, label: 'Rural' },
          { value: 2, label: 'Urban' },
          { value: 3, label: 'Semi_Urban' },
        ]);
      }
    }
    loadDropdowns();
  }, []);

  const personalData = (formData as any)?.personal || {};

  const { control, handleSubmit, formState, watch } = useForm({
    defaultValues: {
      StudentName: personalData.StudentName || '',
      Email: personalData.Email || '',
      DateOfBirth: personalData.DateOfBirth || '',
      ContactNumber: personalData.ContactNumber || '',
      AlternateNumber: personalData.AlternateNumber || '',
      Gender: personalData.Gender || 0,
      Caste: personalData.Caste || 0,
      District: personalData.District || 0,
      Taluk: personalData.Taluk || '',
      Place: personalData.Place || 0,
      Pincode: personalData.Pincode || '',
      ResidentialAddress: personalData.ResidentialAddress || '',
    },
    resolver: zodResolver(professionalFormat11PersonalDetailsSchema),
    mode: 'onChange',
  });

  const isStepValid = useStepValidity(professionalFormat11PersonalDetailsSchema, watch);

  const onSubmit = (data: any) => {
    updateSectionData('personal', data);
    updateValidationState('personal', { isValid: true, data });
    markStepComplete(1);
    navigation.navigate('family');
  };

  const onInvalid = () => {
    Alert.alert(
      'Missing Required Details',
      'Please fill all details marked with * before proceeding.'
    );
  };

  return (
    <FormScreenLayout
      title="Personal Information"
      step={1}
      totalSteps={7}
      onBack={navigation.goBack}
      onNext={handleSubmit(onSubmit, onInvalid)}
      nextDisabled={!isStepValid}
    >
      <FormSectionHeader
        icon="person"
        title="Student Personal Details"
        subtitle="Basic student information, contact, and residential address"
        showRequired
      />

      <FormCard>
        <Controller
          control={control}
          name="StudentName"
          render={({ field: { onChange, value } }) => (
            <VPInputField
              label="Student Name"
              value={value}
              onChangeText={onChange}
              placeholder="Enter student full name"
              error={formState.errors.StudentName?.message as string | undefined}
              required
            />
          )}
        />

        <Controller
          control={control}
          name="Email"
          render={({ field: { onChange, value } }) => (
            <VPInputField
              label="Email"
              value={value}
              onChangeText={onChange}
              placeholder="Enter email address"
              keyboardType="email-address"
              autoCapitalize="none"
              error={formState.errors.Email?.message as string | undefined}
              required
            />
          )}
        />

        <Controller
          control={control}
          name="DateOfBirth"
          render={({ field: { onChange, value } }) => (
            <VPDatePickerField
              label="Date of Birth"
              value={value}
              onChange={onChange}
              error={formState.errors.DateOfBirth?.message as string | undefined}
              maximumDate={new Date()}
              required
            />
          )}
        />

        <Controller
          control={control}
          name="ContactNumber"
          render={({ field: { onChange, value } }) => (
            <VPInputField
              label="Contact Number (WhatsApp Number)"
              value={value}
              onChangeText={onChange}
              placeholder="Enter 10-digit mobile number"
              keyboardType="phone-pad"
              maxLength={10}
              error={formState.errors.ContactNumber?.message as string | undefined}
              required
            />
          )}
        />

        <Controller
          control={control}
          name="AlternateNumber"
          render={({ field: { onChange, value } }) => (
            <VPInputField
              label="Alternate Number"
              value={value}
              onChangeText={onChange}
              placeholder="Enter alternate 10-digit number"
              keyboardType="phone-pad"
              maxLength={10}
              error={resolveAlternatePhoneError(
                watch('ContactNumber'),
                value,
                formState.errors.AlternateNumber?.message as string | undefined
              )}
            />
          )}
        />

        <Controller
          control={control}
          name="Gender"
          render={({ field: { onChange, value } }) => (
            <ModalSelectField
              label="Gender"
              value={value}
              onChange={onChange}
              options={genderOptions}
              placeholder="Select Gender"
              error={formState.errors.Gender?.message as string | undefined}
              required
            />
          )}
        />

        <Controller
          control={control}
          name="Caste"
          render={({ field: { onChange, value } }) => (
            <ModalSelectField
              label="Caste"
              value={value}
              onChange={onChange}
              options={casteOptions}
              placeholder="Select Caste"
              error={formState.errors.Caste?.message as string | undefined}
              required
            />
          )}
        />

        <Controller
          control={control}
          name="District"
          render={({ field: { onChange, value } }) => (
            <ModalSelectField
              label="District"
              value={value}
              onChange={onChange}
              options={districtOptions}
              placeholder="Select District"
              error={formState.errors.District?.message as string | undefined}
              required
            />
          )}
        />

        <Controller
          control={control}
          name="Taluk"
          render={({ field: { onChange, value } }) => (
            <VPInputField
              label="Taluk"
              value={value}
              onChangeText={onChange}
              placeholder="Enter taluk name"
              error={formState.errors.Taluk?.message as string | undefined}
              required
            />
          )}
        />

        <Controller
          control={control}
          name="Place"
          render={({ field: { onChange, value } }) => (
            <ModalSelectField
              label="Place (Area Type)"
              value={value}
              onChange={onChange}
              options={placeOptions}
              placeholder="Select Place"
              error={formState.errors.Place?.message as string | undefined}
              required
            />
          )}
        />

        <Controller
          control={control}
          name="Pincode"
          render={({ field: { onChange, value } }) => (
            <VPInputField
              label="Pincode"
              value={value}
              onChangeText={onChange}
              placeholder="Enter 6-digit PIN code"
              keyboardType="number-pad"
              maxLength={6}
              error={formState.errors.Pincode?.message as string | undefined}
              required
            />
          )}
        />

        <Controller
          control={control}
          name="ResidentialAddress"
          render={({ field: { onChange, value } }) => (
            <VPInputField
              label="Residential Address"
              value={value}
              onChangeText={onChange}
              placeholder="Enter full residential address (House No, Street, Landmark, etc.)"
              multiline
              numberOfLines={3}
              error={formState.errors.ResidentialAddress?.message as string | undefined}
              required
            />
          )}
        />
      </FormCard>
    </FormScreenLayout>
  );
}

const styles = StyleSheet.create({});
