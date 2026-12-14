import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import FormCard from '@/components/common/FormCard';
import FormSectionHeader from '@/components/common/FormSectionHeader';
import VPInputField from '@/components/common/VPInputField';
import FileUploadField from '@/components/form/FileUploadField';
import UploadSizeNotice from '@/components/form/UploadSizeNotice';
import FormScreenLayout from '@/components/layout/FormScreenLayout';
import { colors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';
import { radius } from '@/theme/radius';
import { pickDocument } from '@/utils/filePicker';
import { getTotalUploadSizeBytes } from '@/utils/uploadSize';
import { useFormEngineStore } from '@/store/useFormEngineStore';
import { withInterFontStyles } from '@/theme/interFont';

const PAYANA_DOC_KEYS = [
  'latestMarksCard',
  'studentPassbookFP',
  'studentPhoto',
  'dwellingUnit',
  'aadhaarCard',
] as const;

const DOC_LABELS: Record<string, { title: string; subtitle: string; icon: string }> = {
  latestMarksCard: {
    title: 'Latest Mark sheet/semester result',
    subtitle: 'Upload latest marks sheet or semester result copy',
    icon: 'school',
  },
  studentPassbookFP: {
    title: 'Student Bank Passbook First page',
    subtitle: 'Upload student bank passbook first page',
    icon: 'card',
  },
  studentPhoto: {
    title: 'Student photo/selfie photo',
    subtitle: 'Upload student recent photograph or selfie',
    icon: 'person',
  },
  dwellingUnit: {
    title: 'Family Photo in front of the house',
    subtitle: 'Upload family photo in front of your dwelling unit',
    icon: 'home',
  },
  aadhaarCard: {
    title: "Student's Aadhar card photo",
    subtitle: "Upload student's Aadhaar card copy",
    icon: 'document-text',
  },
};

const IMAGE_DOC_TYPES = ['image/jpeg', 'image/png', 'application/pdf'];

export default function PayanaDocumentSection({ navigation }: any) {
  const {
    updateSectionData,
    markStepComplete,
    updateValidationState,
    formData,
    uploadState,
    updateUploadState,
  } = useFormEngineStore();

  const documentData = (formData as any)?.documents ?? {};
  const [houseVisitLink, setHouseVisitLink] = useState<string>(
    documentData.houseVisitLink ?? ''
  );

  const handleFileUpload = async (documentKey: string) => {
    updateUploadState(documentKey, { isUploading: true, error: undefined, progress: 0 });

    const file = await pickDocument(IMAGE_DOC_TYPES);

    if (!file) {
      updateUploadState(documentKey, { isUploading: false });
      return;
    }

    if (file.size && file.size > 50 * 1024 * 1024) {
      updateUploadState(documentKey, {
        isUploading: false,
        error: 'File size exceeds 50MB limit.',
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
      houseVisitLink,
    };

    updateSectionData('documents', updatedDocuments);
    updateUploadState(documentKey, { isUploading: false, uploaded: true, error: undefined });
  };

  const handleFileRemove = (documentKey: string) => {
    const updatedDocuments = { ...documentData };
    delete updatedDocuments[documentKey];
    updateSectionData('documents', updatedDocuments);
    updateUploadState(documentKey, { isUploading: false, uploaded: false, error: undefined });
  };

  const handleLinkChange = (link: string) => {
    setHouseVisitLink(link);
    updateSectionData('documents', {
      ...documentData,
      houseVisitLink: link,
    });
  };

  const allRequiredFilesUploaded = PAYANA_DOC_KEYS.every(
    (key) => !!documentData[key]
  );

  const onSubmit = () => {
    if (!allRequiredFilesUploaded) {
      return;
    }

    const updatedDocuments = {
      ...documentData,
      houseVisitLink,
    };

    updateSectionData('documents', updatedDocuments);
    updateValidationState('documents', { isValid: true, data: updatedDocuments });
    markStepComplete(5);
    navigation.navigate('review');
  };

  return (
    <FormScreenLayout
      title="Documents & Location"
      step={5}
      totalSteps={7}
      onBack={navigation.goBack}
      onNext={onSubmit}
      nextDisabled={!allRequiredFilesUploaded}
    >
      <FormSectionHeader
        icon="attach"
        title="Documents Upload"
        subtitle="Make sure you take a clear photo of all documents"
        showRequired
      />

      {/* Website Note Box */}
      <View style={styles.topNoticeBanner}>
        <Text style={styles.noticeHeading}>Note:</Text>
        <Text style={styles.topNoticeText}>
          Make sure you take a clear photo of all the documents and upload. Only one file for each document type is allowed.
        </Text>
      </View>

      <UploadSizeNotice
        totalBytes={getTotalUploadSizeBytes((formData as any)?.documents)}
      />

      <FormCard>
        {PAYANA_DOC_KEYS.map((documentKey) => {
          const docMeta = DOC_LABELS[documentKey];
          const fileEntry = documentData[documentKey];
          const fileState = uploadState[documentKey] || { isUploading: false, uploaded: false };

          return (
            <FileUploadField
              key={documentKey}
              title={docMeta.title}
              subtitle={docMeta.subtitle}
              file={fileEntry?.file}
              meta={fileState}
              onUpload={() => handleFileUpload(documentKey)}
              onDelete={() => handleFileRemove(documentKey)}
              maxSize={50 * 1024 * 1024}
            />
          );
        })}
      </FormCard>

      {/* House Location Link */}
      <FormSectionHeader
        icon="location"
        title="House Location"
        subtitle="Google Maps Link"
      />

      <FormCard>
        <VPInputField
          label="Your House Location (Google Maps Link)"
          value={houseVisitLink}
          onChangeText={handleLinkChange}
          placeholder="Paste Google link here"
          keyboardType="url"
          autoCapitalize="none"
        />
      </FormCard>
    </FormScreenLayout>
  );
}

const styles = StyleSheet.create(
  withInterFontStyles({
  topNoticeBanner: {
    backgroundColor: '#fffbeb',
    borderWidth: 1,
    borderColor: '#fde68a',
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  noticeHeading: {
    fontSize: typography.body,
    fontWeight: '700',
    color: '#92400e',
    marginBottom: 2,
  },
  topNoticeText: {
    fontSize: typography.caption,
    color: '#78350f',
    lineHeight: 18,
  },
}));
