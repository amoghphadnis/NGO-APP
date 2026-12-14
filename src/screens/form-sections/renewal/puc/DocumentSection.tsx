import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';

import FormCard from '@/components/common/FormCard';
import FormSectionHeader from '@/components/common/FormSectionHeader';
import FileUploadField from '@/components/form/FileUploadField';
import UploadSizeNotice from '@/components/form/UploadSizeNotice';
import FormScreenLayout from '@/components/layout/FormScreenLayout';
import { useFormEngineStore } from '@/store/useFormEngineStore';
import { colors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';
import { radius } from '@/theme/radius';
import { DocumentFile, UploadedDocument } from '@/types/documents';
import { pickDocument } from '@/utils/filePicker';
import { getTotalUploadSizeBytes } from '@/utils/uploadSize';
import { withInterFontStyles } from '@/theme/interFont';

export default function RenewalPucDocumentSection({ navigation }: any) {
  const { formData, updateSectionData, markStepComplete, updateValidationState } =
    useFormEngineStore();

  const savedDocs = (formData as any)?.documents || {};

  const [documents, setDocuments] = useState<Record<string, UploadedDocument | undefined>>({
    marksheet: savedDocs.marksheet,
    thankingLetter: savedDocs.thankingLetter,
    thankingVolunteerLetter: savedDocs.thankingVolunteerLetter,
    passbook: savedDocs.passbook,
    photo: savedDocs.photo,
    feesReceipt: savedDocs.feesReceipt,
    thankingVideo: savedDocs.thankingVideo,
  });

  const [uploadMeta, setUploadMeta] = useState<
    Record<string, { isUploading: boolean; uploaded: boolean; progress: number; error?: string }>
  >({
    marksheet: { isUploading: false, uploaded: Boolean(savedDocs.marksheet), progress: savedDocs.marksheet ? 100 : 0 },
    thankingLetter: { isUploading: false, uploaded: Boolean(savedDocs.thankingLetter), progress: savedDocs.thankingLetter ? 100 : 0 },
    thankingVolunteerLetter: { isUploading: false, uploaded: Boolean(savedDocs.thankingVolunteerLetter), progress: savedDocs.thankingVolunteerLetter ? 100 : 0 },
    passbook: { isUploading: false, uploaded: Boolean(savedDocs.passbook), progress: savedDocs.passbook ? 100 : 0 },
    photo: { isUploading: false, uploaded: Boolean(savedDocs.photo), progress: savedDocs.photo ? 100 : 0 },
    feesReceipt: { isUploading: false, uploaded: Boolean(savedDocs.feesReceipt), progress: savedDocs.feesReceipt ? 100 : 0 },
    thankingVideo: { isUploading: false, uploaded: Boolean(savedDocs.thankingVideo), progress: savedDocs.thankingVideo ? 100 : 0 },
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

  const onSubmit = () => {
    if (!documents.marksheet?.file?.uri) {
      Alert.alert('Required Document Missing', 'Please upload your Latest Mark Sheet / Semester Result to proceed.');
      return;
    }

    updateSectionData('documents', documents);
    updateValidationState('documents', { isValid: true, data: documents });
    markStepComplete(5);
    navigation.navigate('review');
  };

  const isNextDisabled = !documents.marksheet?.file?.uri;

  return (
    <FormScreenLayout
      title="Documents Upload"
      step={5}
      totalSteps={7}
      onBack={navigation.goBack}
      onNext={onSubmit}
      nextDisabled={isNextDisabled}
      nextLabel="Review Application"
    >
      <FormSectionHeader
        icon="document-attach"
        title="Section 5: Documents"
        subtitle="Upload clear photos or PDFs from your device"
        showRequired
      />

      <UploadSizeNotice totalBytes={totalBytes} />

      <FormCard>
        <View style={styles.yellowInfoNote}>
          <Text style={styles.yellowInfoText}>
            Upload the following documents (Take photo in your mobile and upload — Only Images/Photos/PDF are allowed).
          </Text>
        </View>

        {/* 1. Latest Mark sheet / Semester Result (Required) */}
        <FileUploadField
          title="Latest Mark sheet / Semester Result"
          subtitle="Upload 1 file. Max 50 MB."
          badge="Required"
          file={documents.marksheet?.file}
          meta={uploadMeta.marksheet}
          onUpload={() => handlePickFile('marksheet')}
          onDelete={() => handleDeleteFile('marksheet')}
          maxSize={50 * 1024 * 1024}
          acceptedTypes={['image/jpeg', 'image/png', 'application/pdf']}
        />

        {/* 2. Thanking Letter to the Donor */}
        <FileUploadField
          title="Thanking Letter to the Donor"
          subtitle="Mention result, achievements & placements. Max 50 MB."
          badge="Optional"
          file={documents.thankingLetter?.file}
          meta={uploadMeta.thankingLetter}
          onUpload={() => handlePickFile('thankingLetter')}
          onDelete={() => handleDeleteFile('thankingLetter')}
          maxSize={50 * 1024 * 1024}
          acceptedTypes={['image/jpeg', 'image/png', 'application/pdf']}
        />

        {/* 3. Thanking Letter to the Volunteer */}
        <FileUploadField
          title="Thanking Letter to the Volunteer"
          subtitle="Upload volunteer letter. Max 50 MB."
          badge="Optional"
          file={documents.thankingVolunteerLetter?.file}
          meta={uploadMeta.thankingVolunteerLetter}
          onUpload={() => handlePickFile('thankingVolunteerLetter')}
          onDelete={() => handleDeleteFile('thankingVolunteerLetter')}
          maxSize={50 * 1024 * 1024}
          acceptedTypes={['image/jpeg', 'image/png', 'application/pdf']}
        />

        {/* 4. Student Bank Passbook (First Page) */}
        <FileUploadField
          title="Student Bank Passbook (First Page)"
          subtitle="Passbook first page with account & IFSC. Max 50 MB."
          badge="Optional"
          file={documents.passbook?.file}
          meta={uploadMeta.passbook}
          onUpload={() => handlePickFile('passbook')}
          onDelete={() => handleDeleteFile('passbook')}
          maxSize={50 * 1024 * 1024}
          acceptedTypes={['image/jpeg', 'image/png', 'application/pdf']}
        />

        {/* 5. Student Latest Selfie / Photo */}
        <FileUploadField
          title="Student Latest Selfie / Photo"
          subtitle="Recent photograph or selfie. Max 50 MB."
          badge="Optional"
          file={documents.photo?.file}
          meta={uploadMeta.photo}
          onUpload={() => handlePickFile('photo', ['image/jpeg', 'image/png'])}
          onDelete={() => handleDeleteFile('photo')}
          maxSize={50 * 1024 * 1024}
          acceptedTypes={['image/jpeg', 'image/png']}
        />

        {/* 6. College Fees Receipt */}
        <FileUploadField
          title="College Fees Receipt"
          subtitle="Fee payment receipt copy. Max 50 MB."
          badge="Optional"
          file={documents.feesReceipt?.file}
          meta={uploadMeta.feesReceipt}
          onUpload={() => handlePickFile('feesReceipt')}
          onDelete={() => handleDeleteFile('feesReceipt')}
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

        {/* 7. Thanking Video for the Donor */}
        <FileUploadField
          title="Thanking Video for the Donor"
          subtitle="30 sec to 1 min selfie video. Max 100 MB."
          badge="Optional"
          file={documents.thankingVideo?.file}
          meta={uploadMeta.thankingVideo}
          onUpload={() =>
            handlePickFile(
              'thankingVideo',
              ['video/mp4', 'video/quicktime', 'video/x-msvideo', 'video/*'],
              100 * 1024 * 1024
            )
          }
          onDelete={() => handleDeleteFile('thankingVideo')}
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
