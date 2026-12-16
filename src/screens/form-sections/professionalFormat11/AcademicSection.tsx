import ModalSelectField, { Option } from '@/components/common/ModalSelectField';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Alert, StyleSheet } from 'react-native';

import { getProfessionalFormat11Dropdowns } from '@/api/forms/professionalFormat11Api';
import DecimalInputField from '@/components/common/DecimalInputField';
import FormCard from '@/components/common/FormCard';
import FormSectionHeader from '@/components/common/FormSectionHeader';
import VPInputField from '@/components/common/VPInputField';
import FormScreenLayout from '@/components/layout/FormScreenLayout';
import { useStepValidity } from '@/hooks/useStepValidity';
import { professionalFormat11AcademicDetailsSchema } from '@/forms/professionalFormat11/validation';
import { useFormEngineStore } from '@/store/useFormEngineStore';

export default function ProfessionalFormat11AcademicSection({ navigation }: any) {
  const {
    updateSectionData,
    markStepComplete,
    updateValidationState,
    formData,
  } = useFormEngineStore();

  const [courseOptions, setCourseOptions] = useState<Option<number>[]>([]);
  const [collegeTypeOptions, setCollegeTypeOptions] = useState<Option<number>[]>([]);

  useEffect(() => {
    async function loadDropdowns() {
      const response = await getProfessionalFormat11Dropdowns();
      if (response.success && response.data) {
        setCourseOptions(
          response.data.courses?.map((c: any) => ({
            value: Number(c.value),
            label: c.label,
          })) || []
        );
        setCollegeTypeOptions(
          response.data.collegeTypes?.map((ct: any) => ({
            value: Number(ct.value),
            label: ct.label,
          })) || []
        );
      } else {
        setCourseOptions([
          { value: 1, label: 'Engineering' },
          { value: 2, label: 'Medical' },
        ]);
        setCollegeTypeOptions([
          { value: 1, label: 'Government' },
          { value: 2, label: 'Aided' },
          { value: 3, label: 'Private' },
        ]);
      }
    }
    loadDropdowns();
  }, []);

  const academicData = (formData as any)?.academic || {};

  const { control, handleSubmit, formState, watch } = useForm({
    defaultValues: {
      SecuredPercentage: academicData.SecuredPercentage ?? (null as any),
      CetNeetRank: academicData.CetNeetRank || '',
      CourseJoined: academicData.CourseJoined || 0,
      CourseStream: academicData.CourseStream || '',
      CollegeName: academicData.CollegeName || '',
      CollegeType: academicData.CollegeType || 0,
      CollegeFees: academicData.CollegeFees ?? (null as any),
      CollegeContactNumber: academicData.CollegeContactNumber || '',
    },
    resolver: zodResolver(professionalFormat11AcademicDetailsSchema),
    mode: 'onChange',
  });

  const isStepValid = useStepValidity(professionalFormat11AcademicDetailsSchema, watch);

  const onSubmit = (data: any) => {
    updateSectionData('academic', data);
    updateValidationState('academic', { isValid: true, data });
    markStepComplete(3);
    navigation.navigate('bank');
  };

  const onInvalid = () => {
    Alert.alert(
      'Missing Required Details',
      'Please fill all details marked with * before proceeding.'
    );
  };

  return (
    <FormScreenLayout
      title="Academic Information"
      step={3}
      totalSteps={7}
      onBack={navigation.goBack}
      onNext={handleSubmit(onSubmit, onInvalid)}
      nextDisabled={!isStepValid}
    >
      <FormSectionHeader
        icon="school"
        title="Academic & College Details"
        subtitle="PUC-II score, CET/NEET rank and enrolled college details"
        showRequired
      />

      <FormCard>
        <Controller
          control={control}
          name="SecuredPercentage"
          render={({ field: { onChange, value } }) => (
            <DecimalInputField
              label="Secured Percentage in PUC II"
              value={value}
              onChangeValue={onChange}
              placeholder="e.g. 85.5"
              error={formState.errors.SecuredPercentage?.message as string | undefined}
              required
            />
          )}
        />

        <Controller
          control={control}
          name="CetNeetRank"
          render={({ field: { onChange, value } }) => (
            <VPInputField
              label="CET / NEET Rank"
              value={value}
              onChangeText={onChange}
              placeholder="Enter rank if applicable (e.g. 15420)"
              keyboardType="number-pad"
              error={formState.errors.CetNeetRank?.message as string | undefined}
            />
          )}
        />

        <Controller
          control={control}
          name="CourseJoined"
          render={({ field: { onChange, value } }) => (
            <ModalSelectField
              label="Course Joined"
              value={value}
              onChange={onChange}
              options={courseOptions}
              placeholder="Select Course"
              error={formState.errors.CourseJoined?.message as string | undefined}
              required
            />
          )}
        />

        <Controller
          control={control}
          name="CourseStream"
          render={({ field: { onChange, value } }) => (
            <VPInputField
              label="Course Stream"
              value={value}
              onChangeText={onChange}
              placeholder="e.g. Computer Science, Mechanical, MBBS"
              error={formState.errors.CourseStream?.message as string | undefined}
              required
            />
          )}
        />

        <Controller
          control={control}
          name="CollegeName"
          render={({ field: { onChange, value } }) => (
            <VPInputField
              label="College Name"
              value={value}
              onChangeText={onChange}
              placeholder="Enter enrolled college name"
              error={formState.errors.CollegeName?.message as string | undefined}
              required
            />
          )}
        />

        <Controller
          control={control}
          name="CollegeType"
          render={({ field: { onChange, value } }) => (
            <ModalSelectField
              label="College Type"
              value={value}
              onChange={onChange}
              options={collegeTypeOptions}
              placeholder="Select College Type"
              error={formState.errors.CollegeType?.message as string | undefined}
              required
            />
          )}
        />

        <Controller
          control={control}
          name="CollegeFees"
          render={({ field: { onChange, value } }) => (
            <DecimalInputField
              label="College Fees"
              value={value}
              onChangeValue={onChange}
              placeholder="Enter total college fees in ₹"
              error={formState.errors.CollegeFees?.message as string | undefined}
              required
            />
          )}
        />

        <Controller
          control={control}
          name="CollegeContactNumber"
          render={({ field: { onChange, value } }) => (
            <VPInputField
              label="College Contact Number"
              value={value}
              onChangeText={onChange}
              placeholder="Enter 10-digit college contact number"
              keyboardType="phone-pad"
              maxLength={10}
              error={formState.errors.CollegeContactNumber?.message as string | undefined}
              required
            />
          )}
        />
      </FormCard>
    </FormScreenLayout>
  );
}

const styles = StyleSheet.create({});
