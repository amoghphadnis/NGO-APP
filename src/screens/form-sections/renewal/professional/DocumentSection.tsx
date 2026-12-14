import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';

import FormCard from '@/components/common/FormCard';
import FormSectionHeader from '@/components/common/FormSectionHeader';
import FileUploadField from '@/components/form/FileUploadField';
import UploadSizeNotice from '@/components/form/UploadSizeNotice';
import FormScreenLayout from '@/components/layout/FormScreenLayout';
import { useFormEngineStore } from '@/store/useFormEngineStore';
import { spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';
import { radius } from '@/theme/radius';
import { DocumentFile, UploadedDocument } from '@/types/documents';
import { pickDocument } from '@/utils/filePicker';
import { getTotalUploadSizeBytes } from '@/utils/uploadSize';
import { withInterFontStyles } from '@/theme/interFont';

export default function RenewalProfessionalDocumentSection({ navigation }: any) {
  const { formData, updateSectionData, markStepComplete, updateValidationState } =
    useFormEngineStore();

  const savedDocs = (formData as any)?.documents || {};

  const [documents, setDocuments] = useState<Record<string, UploadedDocument | undefined>>({
    latestMarksheetFile: savedDocs.latestMarksheetFile,
    studentPassbookFile: savedDocs.studentPassbookFile,
    studentSelfieFile: savedDocs.studentSelfieFile,
    collegeFrontPhotoFile: savedDocs.collegeFrontPhotoFile,
    feesReceiptFile: savedDocs.feesReceiptFile,
    thankingVolunteerLetterFile: savedDocs.thankingVolunteerLetterFile,
    thankingDonorLetterFile: savedDocs.thankingDonorLetterFile,
    thankingVideoFile: savedDocs.thankingVideoFile,
  });

  const [uploadMeta, setUploadMeta] = useState<
    Record<string, { isUploading: boolean; uploaded: boolean; progress: number; error?: string }>
  >({
    latestMarksheetFile: { isUploading: false, uploaded: Boolean(savedDocs.latestMarksheetFile), progress: savedDocs.latestMarksheetFile ? 100 : 0 },
    studentPassbookFile: { isUploading: false, uploaded: Boolean(savedDocs.studentPassbookFile), progress: savedDocs.studentPassbookFile ? 100 : 0 },
    studentSelfieFile: { isUploading: false, uploaded: Boolean(savedDocs.studentSelfieFile), progress: savedDocs.studentSelfieFile ? 100 : 0 },
    collegeFrontPhotoFile: { isUploading: false, uploaded: Boolean(savedDocs.collegeFrontPhotoFile), progress: savedDocs.collegeFrontPhotoFile ? 100 : 0 },
    feesReceiptFile: { isUploading: false, uploaded: Boolean(savedDocs.feesReceiptFile), progress: savedDocs.feesReceiptFile ? 100 : 0 },
    thankingVolunteerLetterFile: { isUploading: false, uploaded: Boolean(savedDocs.thankingVolunteerLetterFile), progress: savedDocs.thankingVolunteerLetterFile ? 100 : 0 },
    thankingDonorLetterFile: { isUploading: false, uploaded: Boolean(savedDocs.thankingDonorLetterFile), progress: savedDocs.thankingDonorLetterFile ? 100 : 0 },
    thankingVideoFile: { isUploading: false, uploaded: Boolean(savedDocs.thankingVideoFile), progress: savedDocs.thankingVideoFile ? 100 : 0 },
  });

  const handlePickFile = async (
    fieldKey: string,
    acceptedTypes: string[] = ['image/jpeg', 'image/png', 'application/pdf'],
    maxSize: number = 50 * 1024 * 1024
  ) => {
    try {
      setUploadMeta((prev) => ({
        ...prev,
        [fieldKey]: { isUploading: true, uploaded: false, progress: 30, error: undefined },
      }));

      const file = await pickDocument(acceptedTypes);

      if (!file) {
        setUploadMeta((prev) => ({
          ...prev,
          [fieldKey]: { isUploading: false, uploaded: false, progress: 0 },
        }));
        return;
      }

      const fileSize = file.size ?? 0;
      if (maxSize && fileSize > maxSize) {
        const maxMB = Math.round(maxSize / (1024 * 1024));
        Alert.alert('File Too Large', `Please select a file smaller than ${maxMB}MB.`);
        setUploadMeta((prev) => ({
          ...prev,
          [fieldKey]: { isUploading: false, uploaded: false, progress: 0, error: `File exceeds ${maxMB}MB` },
        }));
        return;
      }

      const uploadedDoc: UploadedDocument = {
        file: file as DocumentFile,
        uploadedAt: new Date().toISOString(),
      };

      setDocuments((prev) => ({
        ...prev,
        [fieldKey]: uploadedDoc,
      }));

      setUploadMeta((prev) => ({
        ...prev,
        [fieldKey]: { isUploading: false, uploaded: true, progress: 100, error: undefined },
      }));
    } catch (err: any) {
      console.error(`Error picking ${fieldKey}:`, err);
      setUploadMeta((prev) => ({
        ...prev,
        [fieldKey]: { isUploading: false, uploaded: false, progress: 0, error: err.message },
      }));
    }
  };

  const handleDeleteFile = (fieldKey: string) => {
    setDocuments((prev) => ({
      ...prev,
      [fieldKey]: undefined,
    }));
    setUploadMeta((prev) => ({
      ...prev,
      [fieldKey]: { isUploading: false, uploaded: false, progress: 0 },
    }));
  };

  const totalBytes = getTotalUploadSizeBytes(documents);

  const requiredFields = [
    { key: 'latestMarksheetFile', label: 'Latest Mark sheet / Semester result' },
    { key: 'studentPassbookFile', label: 'Student Bank Passbook first page' },
    { key: 'studentSelfieFile', label: 'Student Latest Selfie/photo' },
    { key: 'collegeFrontPhotoFile', label: 'Students photo in front of college' },
    { key: 'feesReceiptFile', label: 'Fees Receipt' },
    { key: 'thankingVolunteerLetterFile', label: 'Thanking Letter to the Volunteer' },
    { key: 'thankingDonorLetterFile', label: 'Thanking Letter to the Donor' },
  ];
  const allRequiredUploaded = requiredFields.every((f) => !!documents[f.key]?.file?.uri);

  const onSubmit = () => {
    const missing = requiredFields.filter((f) => !documents[f.key]?.file?.uri);
    if (missing.length > 0) {
      Alert.alert(
        'Required Document Missing',
        `Please upload the following required documents before proceeding:\n\n• ${missing.map((m) => m.label).join('\n• ')}`
      );
      return;
    }

    updateSectionData('documents', documents);
    updateValidationState('documents', { isValid: true, data: documents });
    markStepComplete(4);
    navigation.navigate('review');
  };

  return (
    <FormScreenLayout
      title="Documents Upload"
      step={4}
      totalSteps={6}
      onBack={navigation.goBack}
      onNext={onSubmit}
      nextDisabled={!allRequiredUploaded}
      nextLabel="Review Application"
    >
      <FormSectionHeader
        icon="document-attach"
        title="Section 4: Documents Upload"
        subtitle="Upload clear photos or PDFs from your device"
        showRequired
      />

      <UploadSizeNotice totalBytes={totalBytes} />

      <FormCard>
        <View style={styles.yellowInfoNote}>
          <Text style={styles.yellowInfoText}>
            Upload the following documents (Take photo in your mobile and upload — Only Image/Photos/PDF are allowed).
          </Text>
        </View>

        {/* 1. Latest Mark sheet / Semester result */}
        <FileUploadField
          title="Latest Mark sheet / Semester result"
          subtitle="Upload 1 file. Max 50 MB."
          badge="Required"
          file={documents.latestMarksheetFile?.file}
          meta={uploadMeta.latestMarksheetFile}
          onUpload={() => handlePickFile('latestMarksheetFile')}
          onDelete={() => handleDeleteFile('latestMarksheetFile')}
          maxSize={50 * 1024 * 1024}
          acceptedTypes={['image/jpeg', 'image/png', 'application/pdf']}
        />

        {/* 2. Student Bank Passbook first page */}
        <FileUploadField
          title="Student Bank Passbook first page"
          subtitle="Passbook first page with account & IFSC. Max 50 MB."
          badge="Required"
          file={documents.studentPassbookFile?.file}
          meta={uploadMeta.studentPassbookFile}
          onUpload={() => handlePickFile('studentPassbookFile')}
          onDelete={() => handleDeleteFile('studentPassbookFile')}
          maxSize={50 * 1024 * 1024}
          acceptedTypes={['image/jpeg', 'image/png', 'application/pdf']}
        />

        {/* 3. Student Latest Selfie/photo */}
        <FileUploadField
          title="Student Latest Selfie/photo"
          subtitle="Recent photograph or selfie. Max 50 MB."
          badge="Required"
          file={documents.studentSelfieFile?.file}
          meta={uploadMeta.studentSelfieFile}
          onUpload={() => handlePickFile('studentSelfieFile', ['image/jpeg', 'image/png'])}
          onDelete={() => handleDeleteFile('studentSelfieFile')}
          maxSize={50 * 1024 * 1024}
          acceptedTypes={['image/jpeg', 'image/png']}
        />

        {/* 4. Students photo in front of college */}
        <FileUploadField
          title="Students photo in front of college"
          subtitle="Photograph standing in front of college. Max 50 MB."
          badge="Required"
          file={documents.collegeFrontPhotoFile?.file}
          meta={uploadMeta.collegeFrontPhotoFile}
          onUpload={() => handlePickFile('collegeFrontPhotoFile', ['image/jpeg', 'image/png'])}
          onDelete={() => handleDeleteFile('collegeFrontPhotoFile')}
          maxSize={50 * 1024 * 1024}
          acceptedTypes={['image/jpeg', 'image/png']}
        />

        {/* 5. Fees Receipt */}
        <FileUploadField
          title="Fees Receipt"
          subtitle="College fee payment receipt copy. Max 50 MB."
          badge="Required"
          file={documents.feesReceiptFile?.file}
          meta={uploadMeta.feesReceiptFile}
          onUpload={() => handlePickFile('feesReceiptFile')}
          onDelete={() => handleDeleteFile('feesReceiptFile')}
          maxSize={50 * 1024 * 1024}
          acceptedTypes={['image/jpeg', 'image/png', 'application/pdf']}
        />

        {/* 6. Thanking Letter to the Volunteer */}
        <FileUploadField
          title="Thanking Letter to the Volunteer"
          subtitle="Upload volunteer letter. Max 50 MB."
          badge="Required"
          file={documents.thankingVolunteerLetterFile?.file}
          meta={uploadMeta.thankingVolunteerLetterFile}
          onUpload={() => handlePickFile('thankingVolunteerLetterFile')}
          onDelete={() => handleDeleteFile('thankingVolunteerLetterFile')}
          maxSize={50 * 1024 * 1024}
          acceptedTypes={['image/jpeg', 'image/png', 'application/pdf']}
        />

        {/* 7. Thanking Letter to the Donor */}
        <FileUploadField
          title="Thanking Letter to the Donor"
          subtitle="Mention result, achievements & placements. Max 50 MB."
          badge="Required"
          file={documents.thankingDonorLetterFile?.file}
          meta={uploadMeta.thankingDonorLetterFile}
          onUpload={() => handlePickFile('thankingDonorLetterFile')}
          onDelete={() => handleDeleteFile('thankingDonorLetterFile')}
          maxSize={50 * 1024 * 1024}
          acceptedTypes={['image/jpeg', 'image/png', 'application/pdf']}
        />

        {/* Thanking Video Content Box */}
        <View style={styles.videoGuideBox}>
          <Text style={styles.videoGuideHeading}>Thanking video to donor content:</Text>
          <Text style={styles.videoGuideItem}>• Name and your Village/District</Text>
          <Text style={styles.videoGuideItem}>• Course studying and percentage in final exam or last semester exam</Text>
          <Text style={styles.videoGuideItem}>• Any academic achievement or extracurricular activities</Text>
          <Text style={styles.videoGuideItem}>• Your objective / goal in life</Text>
          <Text style={styles.videoGuideItem}>• Thank message to donor</Text>

          <View style={styles.videoDivider} />

          <Text style={styles.videoGuideHeading}>Note:</Text>
          <Text style={styles.videoGuideItem}>• Record a selfie video with clear voice and smiling face</Text>
          <Text style={styles.videoGuideItem}>• Talk in any comfortable language</Text>
          <Text style={styles.videoGuideItem}>• Record at least 30 sec to 1 minute video</Text>
          <Text style={styles.videoGuideItem}>• If video size is big, use a video compressor app</Text>
        </View>

        {/* 8. Thanking Video for the Donor */}
        <FileUploadField
          title="Thanking Video for the Donor"
          subtitle="30 sec to 1 min selfie video. Max 100 MB."
          badge="Optional"
          file={documents.thankingVideoFile?.file}
          meta={uploadMeta.thankingVideoFile}
          onUpload={() =>
            handlePickFile(
              'thankingVideoFile',
              ['video/mp4', 'video/quicktime', 'video/x-msvideo', 'video/*'],
              100 * 1024 * 1024
            )
          }
          onDelete={() => handleDeleteFile('thankingVideoFile')}
          maxSize={100 * 1024 * 1024}
          acceptedTypes={['video/mp4', 'video/quicktime', 'video/x-msvideo', 'video/*']}
        />
      </FormCard>
    </FormScreenLayout>
  );
}

const styles = StyleSheet.create(
  withInterFontStyles({
  yellowInfoNote: {
    backgroundColor: '#fef3c7',
    padding: spacing.sm,
    borderRadius: radius.md,
    marginBottom: spacing.md,
  },
  yellowInfoText: {
    fontSize: typography.caption,
    color: '#92400e',
    lineHeight: 18,
  },
  videoGuideBox: {
    backgroundColor: '#f1f5f9',
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    padding: spacing.md,
    marginTop: spacing.sm,
    marginBottom: spacing.sm,
  },
  videoGuideHeading: {
    fontSize: typography.caption,
    fontWeight: '700',
    color: '#334155',
    marginBottom: 4,
  },
  videoGuideItem: {
    fontSize: typography.small,
    color: '#475569',
    lineHeight: 18,
    marginLeft: 4,
  },
  videoDivider: {
    height: 1,
    backgroundColor: '#e2e8f0',
    marginVertical: 8,
  },
}));
