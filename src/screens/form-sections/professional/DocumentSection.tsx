import { useForm } from 'react-hook-form';
import { Alert } from 'react-native';

import FormCard from '@/components/common/FormCard';
import FormSectionHeader from '@/components/common/FormSectionHeader';
import FileUploadField from '@/components/form/FileUploadField';
import UploadSizeNotice from '@/components/form/UploadSizeNotice';
import FormScreenLayout from '@/components/layout/FormScreenLayout';
import { PROFESSIONAL_FILE_KEYS } from '@/forms/professional/fileKeys';
import { PROFESSIONAL_UPLOAD_RULES, validateUpload } from '@/forms/professional/uploads';
import { pickDocument } from '@/utils/filePicker';
import { getTotalUploadSizeBytes } from '@/utils/uploadSize';
import { useFormEngineStore } from '../../../store/useFormEngineStore';

export default function DocumentSection({ navigation }: any) {
  const { updateSectionData, markStepComplete, updateValidationState, formData, uploadState, updateUploadState } = useFormEngineStore();

  const documentData = (formData as any).documents ?? {
    StudentSelfie: undefined,
    CETNEETRankSheet: undefined,
    DwellingUnitPhoto: undefined,
    MarksSheet12: undefined,
    RequestLetter: undefined,
    HouseVideo: undefined,
    ElectricityBill: undefined,
    IncomeCertificate: undefined,
    RationCard: undefined,
  };

  const { handleSubmit } = useForm();

  const handleFileUpload = async (documentKey: string) => {
    const rule = PROFESSIONAL_UPLOAD_RULES.find((r) => r.key === documentKey);
    updateUploadState(documentKey, { isUploading: true, error: undefined, progress: 0 });

    const acceptedTypes = documentKey === PROFESSIONAL_FILE_KEYS.HOUSE_VIDEO ? ['video/*'] : rule?.acceptedTypes;
    const file = await pickDocument(acceptedTypes);

    if (!file) {
      updateUploadState(documentKey, { isUploading: false });
      return;
    }

    const validation = validateUpload(file, documentKey);
    if (!validation.valid) {
      updateUploadState(documentKey, { isUploading: false, error: validation.error });
      return;
    }

    const updatedDocuments = {
      ...documentData,
      [documentKey]: {
        file: file,
        uploadedAt: new Date().toISOString(),
      },
    };
    updateSectionData('documents', updatedDocuments);
    updateUploadState(documentKey, { isUploading: false, uploaded: true, progress: 100 });
  };

  const handleDeleteFile = (documentKey: string) => {
    const updatedDocuments = {
      ...documentData,
      [documentKey]: null,
    };
    updateSectionData('documents', updatedDocuments);
    updateUploadState(documentKey, { isUploading: false, uploaded: false, error: undefined, progress: 0 });
  };

  const allDocumentsUploaded =
    uploadState[PROFESSIONAL_FILE_KEYS.STUDENT_SELFIE]?.uploaded &&
    uploadState[PROFESSIONAL_FILE_KEYS.CET_NEET_RANK_SHEET]?.uploaded &&
    uploadState[PROFESSIONAL_FILE_KEYS.DWELLING_UNIT_PHOTO]?.uploaded &&
    uploadState[PROFESSIONAL_FILE_KEYS.MARKS_SHEET_12]?.uploaded &&
    uploadState[PROFESSIONAL_FILE_KEYS.REQUEST_LETTER]?.uploaded &&
    uploadState[PROFESSIONAL_FILE_KEYS.HOUSE_VIDEO]?.uploaded &&
    uploadState[PROFESSIONAL_FILE_KEYS.ELECTRICITY_BILL]?.uploaded &&
    uploadState[PROFESSIONAL_FILE_KEYS.INCOME_CERTIFICATE]?.uploaded &&
    uploadState[PROFESSIONAL_FILE_KEYS.RATION_CARD]?.uploaded;

  const onSubmit = () => {
    if (!allDocumentsUploaded) {
      Alert.alert('Required Documents', 'Please upload all 9 required documents before proceeding.');
      return;
    }
    updateValidationState('documents', { isValid: allDocumentsUploaded, data: documentData });
    markStepComplete(4);
    navigation.navigate('review');
  };

  const isNextDisabled = !allDocumentsUploaded;

  const renderUploadField = (fileKey: string, title: string, subtitle: string) => {
    const rule = PROFESSIONAL_UPLOAD_RULES.find((r) => r.key === fileKey);
    return (
      <FormCard>
        <FileUploadField
          title={title}
          subtitle={subtitle}
          file={documentData[fileKey]?.file}
          meta={uploadState[fileKey]}
          onUpload={() => handleFileUpload(fileKey)}
          onDelete={() => handleDeleteFile(fileKey)}
          maxSize={rule?.maxSize ?? 50 * 1024 * 1024}
          acceptedTypes={rule?.acceptedTypes ?? ['image/jpeg', 'image/jpg', 'image/png', 'application/pdf']}
        />
      </FormCard>
    );
  };

  return (
    <FormScreenLayout
      title="Document Upload"
      step={5}
      totalSteps={7}
      onBack={navigation.goBack}
      onNext={handleSubmit(onSubmit)}
      nextDisabled={isNextDisabled}
      nextLabel="Continue to Review"
    >
      <FormSectionHeader
        icon="attach"
        title="Required Documents"
        subtitle="Upload the following documents. Take photos using your mobile phone and upload them. (Only image/file photos are allowed)"
        showRequired
      />

      {renderUploadField(
        PROFESSIONAL_FILE_KEYS.STUDENT_SELFIE,
        "Student's Selfie *",
        'Upload your selfie or photograph'
      )}
      {renderUploadField(
        PROFESSIONAL_FILE_KEYS.MARKS_SHEET_12,
        '12th/PUC Mark Sheet *',
        'Upload your 12th/PUC marks sheet'
      )}
      {renderUploadField(
        PROFESSIONAL_FILE_KEYS.DWELLING_UNIT_PHOTO,
        'Dwelling Unit Photograph *',
        'Photo of the student with family members in front of the house'
      )}
      {renderUploadField(
        PROFESSIONAL_FILE_KEYS.CET_NEET_RANK_SHEET,
        'CET/NEET Rank Sheet *',
        'Upload your CET or NEET rank sheet'
      )}
      {renderUploadField(
        PROFESSIONAL_FILE_KEYS.REQUEST_LETTER,
        'Hand Written Request Letter *',
        'Handwritten request letter addressed to Vidya Poshak'
      )}
      {renderUploadField(
        PROFESSIONAL_FILE_KEYS.HOUSE_VIDEO,
        'Short Video of the House *',
        'Record from outside moving inside, covering all rooms including kitchen, in landscape mode (MP4/MOV, max 50MB)'
      )}
      {renderUploadField(
        PROFESSIONAL_FILE_KEYS.ELECTRICITY_BILL,
        'Latest Electricity bill or House/Tax/site receipts / or related documents *',
        'Upload latest electricity bill or tax/site receipt'
      )}
      {renderUploadField(
        PROFESSIONAL_FILE_KEYS.INCOME_CERTIFICATE,
        'Income Certificate *',
        'Upload family income certificate'
      )}
      {renderUploadField(
        PROFESSIONAL_FILE_KEYS.RATION_CARD,
        'Ration Card Copy (both sides) *',
        'Upload ration card (both front and back sides)'
      )}

      <UploadSizeNotice totalBytes={getTotalUploadSizeBytes(documentData)} />
    </FormScreenLayout>
  );
}
