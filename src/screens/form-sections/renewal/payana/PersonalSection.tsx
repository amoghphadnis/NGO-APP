import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { Alert } from 'react-native';

import FormCard from '@/components/common/FormCard';
import FormSectionHeader from '@/components/common/FormSectionHeader';
import ModalSelectField, { Option } from '@/components/common/ModalSelectField';
import VPDatePickerField from '@/components/common/VPDatePickerField';
import VPInputField from '@/components/common/VPInputField';
import FormScreenLayout from '@/components/layout/FormScreenLayout';
import { useStepValidity } from '@/hooks/useStepValidity';
import { useFormEngineStore } from '@/store/useFormEngineStore';
import { resolveAlternatePhoneError } from '@/utils/phoneInput';
import {
  RenewalPayanaPersonalFormValues,
  renewalPayanaPersonalSchema,
} from '@/validation/renewalPayanaSchemas';

const DISTRICT_OPTIONS: Option<string>[] = [
  { value: '1', label: 'Dharwad' },
  { value: '2', label: 'Gadag' },
  { value: '3', label: 'Belagavi' },
  { value: '4', label: 'Koppal' },
  { value: '5', label: 'Bagalkot' },
  { value: '6', label: 'Vijaypura' },
  { value: '7', label: 'Uttarakannada' },
  { value: '8', label: 'Shimogga' },
  { value: '9', label: 'Davangere' },
  { value: '10', label: 'Haveri' },
  { value: '11', label: 'Other' },
];

const PLACE_OPTIONS: Option<string>[] = [
  { value: '1', label: 'Urban' },
  { value: '2', label: 'Rural' },
  { value: '3', label: 'Semi Urban' },
];

const CASTE_OPTIONS: Option<string>[] = [
  { value: '1', label: 'GM' },
  { value: '2', label: 'OBC' },
  { value: '3', label: 'SC' },
  { value: '4', label: 'ST' },
  { value: '5', label: 'Minority' },
];

export default function RenewalPayanaPersonalSection({ navigation }: any) {
  const { formData, updateSectionData, markStepComplete, updateValidationState } =
    useFormEngineStore();

  const savedData = (formData as any)?.personal || {};

  const { control, handleSubmit, watch } =
    useForm<RenewalPayanaPersonalFormValues>({
      resolver: zodResolver(renewalPayanaPersonalSchema),
      defaultValues: {
        emailId: savedData.emailId || '',
        district: savedData.district ? String(savedData.district) : '',
        otherDistrict: savedData.otherDistrict || '',
        taluk: savedData.taluk || '',
        payanaId: savedData.payanaId || '',
        studentName: savedData.studentName || '',
        dateOfBirth: savedData.dateOfBirth || '',
        residentialAddress: savedData.residentialAddress || '',
        currentAddress: savedData.currentAddress || '',
        primaryNumber: savedData.primaryNumber || '',
        alternateNumber: savedData.alternateNumber || '',
        place: savedData.place ? String(savedData.place) : '',
        caste: savedData.caste ? String(savedData.caste) : '',
      },
      mode: 'onChange',
    });

  const selectedDistrict = watch('district');
  const isOtherDistrict = selectedDistrict === '11';
  const isStepValid = useStepValidity(renewalPayanaPersonalSchema, watch);

  const onSubmit = (data: RenewalPayanaPersonalFormValues) => {
    updateSectionData('personal', data);
    updateValidationState('personal', { isValid: true, data });
    markStepComplete(1);
    navigation.navigate('family');
  };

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
      nextLabel="Save & Continue"
    >
      <FormSectionHeader
        icon="person"
        title="Student Details"
        subtitle="Basic personal and contact information"
      />

      <FormCard>
        {/* Email */}
        <Controller
          control={control}
          name="emailId"
          render={({ field: { onChange, value }, fieldState: { error } }) => (
            <VPInputField
              label="Email *"
              placeholder="e.g. student@gmail.com"
              value={value}
              onChangeText={onChange}
              keyboardType="email-address"
              autoCapitalize="none"
              error={error?.message}
            />
          )}
        />

        {/* District */}
        <Controller
          control={control}
          name="district"
          render={({ field: { onChange, value }, fieldState: { error } }) => (
            <ModalSelectField
              label="District *"
              placeholder="Select District"
              options={DISTRICT_OPTIONS}
              value={value || undefined}
              onChange={onChange}
              error={error?.message}
            />
          )}
        />

        {/* Other District */}
        {isOtherDistrict && (
          <Controller
            control={control}
            name="otherDistrict"
            render={({ field: { onChange, value }, fieldState: { error } }) => (
              <VPInputField
                label="Specify Other District *"
                placeholder="Enter your district"
                value={value}
                onChangeText={onChange}
                error={error?.message}
              />
            )}
          />
        )}

        {/* Taluk */}
        <Controller
          control={control}
          name="taluk"
          render={({ field: { onChange, value }, fieldState: { error } }) => (
            <VPInputField
              label="Taluk *"
              placeholder="Enter taluk"
              value={value}
              onChangeText={onChange}
              error={error?.message}
            />
          )}
        />

        {/* Payana ID */}
        <Controller
          control={control}
          name="payanaId"
          render={({ field: { onChange, value }, fieldState: { error } }) => (
            <VPInputField
              label="Payana ID Number *"
              placeholder="e.g. PAY-12345"
              value={value}
              onChangeText={onChange}
              autoCapitalize="characters"
              error={error?.message}
            />
          )}
        />

        {/* Student Name */}
        <Controller
          control={control}
          name="studentName"
          render={({ field: { onChange, value }, fieldState: { error } }) => (
            <VPInputField
              label="Name of Student *"
              placeholder="Full name as per official records"
              value={value}
              onChangeText={onChange}
              error={error?.message}
            />
          )}
        />

        {/* Date of Birth */}
        <Controller
          control={control}
          name="dateOfBirth"
          render={({ field: { onChange, value }, fieldState: { error } }) => (
            <VPDatePickerField
              label="Date of Birth *"
              value={value}
              onChange={(date) => onChange(typeof date === 'string' ? date : date.toISOString().split('T')[0])}
              placeholder="DD-MM-YYYY"
              error={error?.message}
            />
          )}
        />

        {/* Residential Address */}
        <Controller
          control={control}
          name="residentialAddress"
          render={({ field: { onChange, value }, fieldState: { error } }) => (
            <VPInputField
              label="Residential Address *"
              placeholder="Permanent residential address"
              value={value}
              onChangeText={onChange}
              multiline
              numberOfLines={3}
              error={error?.message}
            />
          )}
        />

        {/* Current Address */}
        <Controller
          control={control}
          name="currentAddress"
          render={({ field: { onChange, value }, fieldState: { error } }) => (
            <VPInputField
              label="Current Address *"
              placeholder="Current staying address"
              value={value}
              onChangeText={onChange}
              multiline
              numberOfLines={3}
              error={error?.message}
            />
          )}
        />

        {/* Primary WhatsApp Number */}
        <Controller
          control={control}
          name="primaryNumber"
          render={({ field: { onChange, value }, fieldState: { error } }) => (
            <VPInputField
              label="Primary (WhatsApp) Number *"
              placeholder="10-digit mobile number"
              value={value}
              onChangeText={onChange}
              keyboardType="phone-pad"
              maxLength={10}
              error={error?.message}
            />
          )}
        />

        {/* Alternate Number */}
        <Controller
          control={control}
          name="alternateNumber"
          render={({ field: { onChange, value }, fieldState: { error } }) => (
            <VPInputField
              label="Alternate Number"
              placeholder="10-digit mobile number"
              value={value}
              onChangeText={onChange}
              keyboardType="phone-pad"
              maxLength={10}
              error={resolveAlternatePhoneError(watch('primaryNumber'), value, error?.message)}
            />
          )}
        />

        {/* Place */}
        <Controller
          control={control}
          name="place"
          render={({ field: { onChange, value }, fieldState: { error } }) => (
            <ModalSelectField
              label="Place *"
              placeholder="Select Place"
              options={PLACE_OPTIONS}
              value={value || undefined}
              onChange={onChange}
              error={error?.message}
            />
          )}
        />

        {/* Caste */}
        <Controller
          control={control}
          name="caste"
          render={({ field: { onChange, value }, fieldState: { error } }) => (
            <ModalSelectField
              label="Caste *"
              placeholder="Select Caste"
              options={CASTE_OPTIONS}
              value={value || undefined}
              onChange={onChange}
              error={error?.message}
            />
          )}
        />
      </FormCard>
    </FormScreenLayout>
  );
}
