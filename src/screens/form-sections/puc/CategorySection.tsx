import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Alert } from 'react-native';

import { getPUCDropdowns } from '@/api/forms/pucApi';
import FormCard from '@/components/common/FormCard';
import FormSectionHeader from '@/components/common/FormSectionHeader';
import ModalSelectField, { Option } from '@/components/common/ModalSelectField';
import VPInputField from '@/components/common/VPInputField';
import FormScreenLayout from '@/components/layout/FormScreenLayout';
import { useStepValidity } from '@/hooks/useStepValidity';
import { PucCategoryHousingFormValues, pucCategoryHousingSchema } from '@/validation/pucSchemas';
import { useFormEngineStore } from '../../../store/useFormEngineStore';

export default function CategorySection({ navigation }: any) {
  const { updateSectionData, markStepComplete, updateValidationState } = useFormEngineStore();

  const [casteOptions, setCasteOptions] = useState<Option<number>[]>([]);
  const [houseTypeOptions, setHouseTypeOptions] = useState<Option<number>[]>([]);
  const [referenceSourceOptions, setReferenceSourceOptions] = useState<Option<number>[]>([]);
  const [loadingDropdowns, setLoadingDropdowns] = useState(true);

  useEffect(() => {
    async function loadDropdowns() {
      const response = await getPUCDropdowns();
      console.log('[CategorySection] Dropdown response:', response);
      if (response.success && response.data) {
        setCasteOptions(response.data.castes?.map((c: any) => ({
          value: Number(c.value),
          label: c.label
        })) || []);
        setHouseTypeOptions(response.data.houseTypes?.map((h: any) => ({
          value: Number(h.value),
          label: h.label
        })) || []);
        setReferenceSourceOptions(response.data.referenceSources?.map((r: any) => ({
          value: Number(r.value),
          label: r.label
        })) || []);
        console.log('[CategorySection] Caste options:', response.data.castes);
        console.log('[CategorySection] House type options:', response.data.houseTypes);
        console.log('[CategorySection] Reference source options:', response.data.referenceSources);
      }
      setLoadingDropdowns(false);
    }
    loadDropdowns();
  }, []);

  const categoryData = {
    casteCategoryID: 0,
    houseTypeID: 0,
    monthlyRent: '',
    referenceSourceID: 0,
  };

  const { control, handleSubmit, formState, watch } = useForm<PucCategoryHousingFormValues>({
    defaultValues: {
      casteCategoryID: categoryData.casteCategoryID || 0,
      houseTypeID: categoryData.houseTypeID || 0,
      monthlyRent: categoryData.monthlyRent,
      referenceSourceID: categoryData.referenceSourceID || 0,
    },
    resolver: zodResolver(pucCategoryHousingSchema),
    mode: 'onChange',
  });

  const selectedHouseType = watch('houseTypeID');
  const showMonthlyRent = selectedHouseType === 2 || selectedHouseType === 3;
  const isStepValid = useStepValidity(pucCategoryHousingSchema, watch);

  const onSubmit = (data: PucCategoryHousingFormValues) => {
    updateSectionData('category', data);
    updateValidationState('category', { isValid: true, data });
    markStepComplete(5);
    navigation.navigate('academic');
  };

  const onInvalid = () => {
    Alert.alert('Missing Required Details', 'Please fill all details marked with * before proceeding.');
  };

  const isNextDisabled = loadingDropdowns || !isStepValid;

  return (
    <FormScreenLayout
      title="Category & Housing"
      step={5}
      onBack={navigation.goBack}
      onNext={handleSubmit(onSubmit, onInvalid)}
      nextDisabled={isNextDisabled}
    >
      {/* Category & Housing Details */}
      <FormSectionHeader
        icon="home"
        title="Category & Housing"
        subtitle="Please provide category and accommodation details"
        showRequired
      />
      
      <FormCard>
        <Controller
          control={control}
          name="casteCategoryID"
          render={({ field: { onChange, value } }) => (
            <ModalSelectField
              label="Caste & Category"
              value={value}
              onChange={onChange}
              options={casteOptions}
              placeholder="Select caste & category"
              error={formState.errors.casteCategoryID?.message}
              required
              disabled={loadingDropdowns}
            />
          )}
        />

        <Controller
          control={control}
          name="houseTypeID"
          render={({ field: { onChange, value } }) => (
            <ModalSelectField
              label="House Type"
              value={value}
              onChange={onChange}
              options={houseTypeOptions}
              placeholder="Select house type"
              error={formState.errors.houseTypeID?.message}
              required
              disabled={loadingDropdowns}
            />
          )}
        />

        {showMonthlyRent && (
          <Controller
            control={control}
            name="monthlyRent"
            render={({ field: { onChange, value } }) => (
              <VPInputField
                label="Monthly Rent (If rented house)"
                value={value}
                onChangeText={onChange}
                placeholder="Enter monthly rent amount"
                keyboardType="numeric"
                error={formState.errors.monthlyRent?.message}
              />
            )}
          />
        )}

        <Controller
          control={control}
          name="referenceSourceID"
          render={({ field: { onChange, value } }) => (
            <ModalSelectField
              label="Reference Source (How did you come to know about this financial assistance program?)"
              value={value}
              onChange={onChange}
              options={referenceSourceOptions}
              placeholder="Select reference source"
              error={formState.errors.referenceSourceID?.message}
              required
              disabled={loadingDropdowns}
            />
          )}
        />
      </FormCard>
    </FormScreenLayout>
  );
}
