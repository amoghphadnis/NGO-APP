import React from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';

import FormCard from '@/components/common/FormCard';
import FormSectionHeader from '@/components/common/FormSectionHeader';
import FileUploadField from '@/components/form/FileUploadField';
import UploadSizeNotice from '@/components/form/UploadSizeNotice';
import FormScreenLayout from '@/components/layout/FormScreenLayout';
import { platform } from '@/theme/platform';
import { spacing } from '@/theme/spacing';
import { radius } from '@/theme/radius';
import { pickDocument } from '@/utils/filePicker';
import { getTotalUploadSizeBytes } from '@/utils/uploadSize';
import { PROFESSIONAL_FORMAT11_UPLOAD_RULES } from '@/forms/professionalFormat11/uploads';
import { useFormEngineStore } from '@/store/useFormEngineStore';
import { withInterFontStyles } from '@/theme/interFont';

export default function ProfessionalFormat11DocumentSection({ navigation }: any) {
  const {
    updateSectionData,
    markStepComplete,
    updateValidationState,
    formData,
    uploadState,
    updateUploadState,
  } = useFormEngineStore();

  const documentData = (formData as any)?.documents ?? {};

  const handleFileUpload = async (documentKey: string, acceptedTypes: string[], maxSize: number) => {
    updateUploadState(documentKey, { isUploading: true, error: undefined, progress: 0 });

    const file = await pickDocument(acceptedTypes);

    if (!file) {
      updateUploadState(documentKey, { isUploading: false });
      return;
    }

    if (file.size && file.size > maxSize) {
      updateUploadState(documentKey, {
        isUploading: false,
        error: `File size exceeds ${Math.round(maxSize / (1024 * 1024))}MB limit.`,
      });
      return;
    }

    const updatedDocuments = {
      ...documentData,
      [documentKey]: {
        file,
        name: file.name,
        size: file.size,
        type: file.type,
      },
    };

    updateSectionData('documents', updatedDocuments);
    updateUploadState(documentKey, { isUploading: false, uploaded: true, error: undefined });
  };

  const handleFileRemove = (documentKey: string) => {
    const updatedDocuments = { ...documentData };
    delete updatedDocuments[documentKey];
    updateSectionData('documents', updatedDocuments);
    updateUploadState(documentKey, { uploaded: false, error: undefined });
  };

  const onSubmit = () => {
    const missingDocs = PROFESSIONAL_FORMAT11_UPLOAD_RULES
      .filter((r) => r.required && !documentData[r.key]?.file);

    if (missingDocs.length > 0) {
      const missingNames = missingDocs.map((r) => r.label).join('\n• ');
      Alert.alert(
        'Missing Mandatory Documents',
        `Please upload the following required documents before proceeding:\n\n• ${missingNames}`
      );
      return;
    }

    updateValidationState('documents', { isValid: true, data: documentData });
    markStepComplete(5);
    navigation.navigate('review');
  };

  const totalSizeBytes = getTotalUploadSizeBytes(documentData);
  const allRequiredUploaded = PROFESSIONAL_FORMAT11_UPLOAD_RULES.every(
    (r) => !r.required || !!documentData[r.key]?.file
  );

  return (
    <FormScreenLayout
      title="Upload Documents"
      step={5}
      totalSteps={7}
      onBack={navigation.goBack}
      onNext={onSubmit}
      nextDisabled={!allRequiredUploaded}
      nextLabel="Review Application"
    >
      <FormSectionHeader
        icon="attach"
        title="Upload Required Documents"
        subtitle="14 mandatory documents + 1 optional document"
        showRequired
      />

      <UploadSizeNotice totalBytes={totalSizeBytes} />

      {/* Website Note Card */}
      <View style={styles.topNoticeBanner}>
        <Text style={styles.noticeHeading}>Note:</Text>
        <Text style={styles.topNoticeText}>
          1. Take photo in your mobile and upload (Only Images/photos are allowed)
        </Text>
        <Text style={styles.topNoticeText}>
          2. All uploaded documents will be verified during the house visit.
        </Text>
      </View>

      <FormCard>
        {PROFESSIONAL_FORMAT11_UPLOAD_RULES.map((rule) => {
          const docState = uploadState[rule.key] || { isUploading: false, uploaded: false };
          const existingDoc = documentData[rule.key];

          return (
            <FileUploadField
              key={rule.key}
              title={rule.label + (rule.required ? ' *' : '')}
              subtitle={rule.helperText || ''}
              file={existingDoc?.file}
              meta={docState}
              onUpload={() => handleFileUpload(rule.key, rule.acceptedTypes, rule.maxSize)}
              onDelete={() => handleFileRemove(rule.key)}
              maxSize={rule.maxSize}
              acceptedTypes={rule.acceptedTypes}
            />
          );
        })}
      </FormCard>
    </FormScreenLayout>
  );
}

const styles = StyleSheet.create(
  withInterFontStyles({
  topNoticeBanner: {
    backgroundColor: '#fef3c7',
    borderWidth: 1,
    borderColor: '#fde68a',
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  noticeHeading: {
    fontSize: platform.normalize.fontSize.body,
    fontWeight: '700',
    color: '#92400e',
    marginBottom: 4,
  },
  topNoticeText: {
    fontSize: platform.normalize.fontSize.body,
    color: '#92400e',
    lineHeight: 20,
    marginBottom: 2,
  },
}));
