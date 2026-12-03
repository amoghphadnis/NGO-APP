import { useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';

import FormCard from '@/components/common/FormCard';
import FormSectionHeader from '@/components/common/FormSectionHeader';
import FileUploadField from '@/components/form/FileUploadField';
import UploadSizeNotice from '@/components/form/UploadSizeNotice';
import FormScreenLayout from '@/components/layout/FormScreenLayout';
import { useFormEngineStore } from '@/store/useFormEngineStore';
import { spacing } from '@/theme/spacing';
import { DocumentFile, UploadedDocument } from '@/types/documents';
import { pickDocument } from '@/utils/filePicker';
import { getTotalUploadSizeBytes } from '@/utils/uploadSize';

export default function RenewalPayanaDocumentSection({ navigation }: any) {
  const { formData, updateSectionData, markStepComplete, updateValidationState } =
    useFormEngineStore();

  const savedDocs = (formData as any)?.documents || {};

  const [documents, setDocuments] = useState<Record<string, UploadedDocument | undefined>>({
    marksheetFile: savedDocs.marksheetFile,
    feesReceiptFile: savedDocs.feesReceiptFile,
    passbookFile: savedDocs.passbookFile,
    selfieFile: savedDocs.selfieFile,
    aadhaarFile: savedDocs.aadhaarFile,
    thankingLetterFile: savedDocs.thankingLetterFile,
    cetNeetRankSheetFile: savedDocs.cetNeetRankSheetFile,
  });

  const [uploadMeta, setUploadMeta] = useState<
    Record<string, { isUploading: boolean; uploaded: boolean; progress: number; error?: string }>
  >({
    marksheetFile: { isUploading: false, uploaded: Boolean(savedDocs.marksheetFile), progress: savedDocs.marksheetFile ? 100 : 0 },
    feesReceiptFile: { isUploading: false, uploaded: Boolean(savedDocs.feesReceiptFile), progress: savedDocs.feesReceiptFile ? 100 : 0 },
    passbookFile: { isUploading: false, uploaded: Boolean(savedDocs.passbookFile), progress: savedDocs.passbookFile ? 100 : 0 },
    selfieFile: { isUploading: false, uploaded: Boolean(savedDocs.selfieFile), progress: savedDocs.selfieFile ? 100 : 0 },
    aadhaarFile: { isUploading: false, uploaded: Boolean(savedDocs.aadhaarFile), progress: savedDocs.aadhaarFile ? 100 : 0 },
    thankingLetterFile: { isUploading: false, uploaded: Boolean(savedDocs.thankingLetterFile), progress: savedDocs.thankingLetterFile ? 100 : 0 },
    cetNeetRankSheetFile: { isUploading: false, uploaded: Boolean(savedDocs.cetNeetRankSheetFile), progress: savedDocs.cetNeetRankSheetFile ? 100 : 0 },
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

  const handleRemoveFile = (fieldKey: string) => {
    setDocuments((prev) => ({
      ...prev,
      [fieldKey]: undefined,
    }));
    setUploadMeta((prev) => ({
      ...prev,
      [fieldKey]: { isUploading: false, uploaded: false, progress: 0, error: undefined },
    }));
  };

  const requiredFields = [
    { key: 'marksheetFile', label: 'Latest Marksheet / Semester Result' },
    { key: 'feesReceiptFile', label: 'Fees Receipt' },
    { key: 'passbookFile', label: 'Student Bank Passbook 1st Page' },
    { key: 'selfieFile', label: 'Student Latest Selfie / Photo' },
    { key: 'aadhaarFile', label: 'Student Aadhaar Card Photo' },
    { key: 'thankingLetterFile', label: 'Thanking Letter for Donor' },
  ];
  const allRequiredUploaded = requiredFields.every((f) => !!documents[f.key]);

  const onNext = () => {
    const missing = requiredFields.filter((f) => !documents[f.key]);
    if (missing.length > 0) {
      Alert.alert(
        'Required Documents Missing',
        `Please upload the following required documents:\n\n• ${missing.map((m) => m.label).join('\n• ')}`
      );
      return;
    }

    updateSectionData('documents', documents);
    updateValidationState('documents', { isValid: true, data: documents });
    markStepComplete(6);
    navigation.navigate('review');
  };

  const totalBytes = getTotalUploadSizeBytes(documents);

  return (
    <FormScreenLayout
      title="Upload Documents"
      step={6}
      totalSteps={7}
      onBack={navigation.goBack}
      onNext={onNext}
      nextDisabled={!allRequiredUploaded}
      nextLabel="Save & Review"
    >
      <FormSectionHeader
        icon="cloud-upload"
        title="Documents Upload"
        subtitle="Upload clear photos or PDFs (Max: 50 MB per file)"
      />

      <View style={styles.noticeContainer}>
        <UploadSizeNotice totalBytes={totalBytes} />
      </View>

      <FormCard>
        {/* 1. Marksheet */}
        <FileUploadField
          title="Latest Marksheet / Semester Result"
          subtitle="Marks card of the latest semester or year (Max: 50MB)"
          badge="Required"
          file={documents.marksheetFile?.file}
          meta={uploadMeta.marksheetFile}
          onUpload={() => handlePickFile('marksheetFile')}
          onDelete={() => handleRemoveFile('marksheetFile')}
          maxSize={50 * 1024 * 1024}
          acceptedTypes={['image/jpeg', 'image/png', 'application/pdf']}
        />

        {/* 2. Fees Receipt */}
        <FileUploadField
          title="Fees Receipt"
          subtitle="College / school fee receipt (Max: 50MB)"
          badge="Required"
          file={documents.feesReceiptFile?.file}
          meta={uploadMeta.feesReceiptFile}
          onUpload={() => handlePickFile('feesReceiptFile')}
          onDelete={() => handleRemoveFile('feesReceiptFile')}
          maxSize={50 * 1024 * 1024}
          acceptedTypes={['image/jpeg', 'image/png', 'application/pdf']}
        />

        {/* 3. Passbook */}
        <FileUploadField
          title="Student Bank Passbook 1st Page"
          subtitle="Clear photo showing name, account number & IFSC (Max: 50MB)"
          badge="Required"
          file={documents.passbookFile?.file}
          meta={uploadMeta.passbookFile}
          onUpload={() => handlePickFile('passbookFile')}
          onDelete={() => handleRemoveFile('passbookFile')}
          maxSize={50 * 1024 * 1024}
          acceptedTypes={['image/jpeg', 'image/png', 'application/pdf']}
        />

        {/* 4. Selfie / Photo */}
        <FileUploadField
          title="Student Latest Selfie / Photo"
          subtitle="Recent clear face photo or selfie (Max: 50MB)"
          badge="Required"
          file={documents.selfieFile?.file}
          meta={uploadMeta.selfieFile}
          onUpload={() => handlePickFile('selfieFile', ['image/jpeg', 'image/png'])}
          onDelete={() => handleRemoveFile('selfieFile')}
          maxSize={50 * 1024 * 1024}
          acceptedTypes={['image/jpeg', 'image/png']}
        />

        {/* 5. Aadhaar Photo */}
        <FileUploadField
          title="Student Aadhaar Card Photo"
          subtitle="Front side of student Aadhaar card (Max: 50MB)"
          badge="Required"
          file={documents.aadhaarFile?.file}
          meta={uploadMeta.aadhaarFile}
          onUpload={() => handlePickFile('aadhaarFile')}
          onDelete={() => handleRemoveFile('aadhaarFile')}
          maxSize={50 * 1024 * 1024}
          acceptedTypes={['image/jpeg', 'image/png', 'application/pdf']}
        />

        {/* 6. Thanking Letter for Donor */}
        <FileUploadField
          title="Thanking Letter for Donor"
          subtitle="Mention your result, achievements & future plans (Max: 50MB)"
          badge="Required"
          file={documents.thankingLetterFile?.file}
          meta={uploadMeta.thankingLetterFile}
          onUpload={() => handlePickFile('thankingLetterFile')}
          onDelete={() => handleRemoveFile('thankingLetterFile')}
          maxSize={50 * 1024 * 1024}
          acceptedTypes={['image/jpeg', 'image/png', 'application/pdf']}
        />

        {/* 7. CET / NEET Rank Sheet */}
        <FileUploadField
          title="CET Rank / NEET Rank Sheet"
          subtitle="Score or rank sheet if applicable (Max: 50MB)"
          badge="Optional"
          file={documents.cetNeetRankSheetFile?.file}
          meta={uploadMeta.cetNeetRankSheetFile}
          onUpload={() => handlePickFile('cetNeetRankSheetFile')}
          onDelete={() => handleRemoveFile('cetNeetRankSheetFile')}
          maxSize={50 * 1024 * 1024}
          acceptedTypes={['image/jpeg', 'image/png', 'application/pdf']}
        />
      </FormCard>
    </FormScreenLayout>
  );
}

const styles = StyleSheet.create({
  noticeContainer: {
    marginBottom: spacing.md,
  },
});
