import { useMutation, useQuery } from '@tanstack/react-query';
import React, { useEffect, useState } from 'react';
import { Alert } from 'react-native';

import {
  renewalProfessionalEditApi,
  RenewalProfessionalUpdateRequest,
} from '@/api/approval/renewalProfessionalEditApi';
import {
  RenewalDocUploadRow,
  RenewalEditModalSheet,
  RenewalEditSectionTitle,
} from '@/components/approval/RenewalEditModalPrimitives';
import ModalSelectField from '@/components/common/ModalSelectField';
import VPInputField from '@/components/common/VPInputField';
import { DocumentFile } from '@/types/documents';
import {
  RawRenewalProfessionalStudent,
  RenewalProfessionalEditFileField,
  RenewalProfessionalUpdateFields,
} from '@/types/renewalApproval';
import { pickDocument } from '@/utils/filePicker';

interface EditRenewalProfessionalModalProps {
  visible: boolean;
  prId: number | null;
  onClose: () => void;
  onSaved: (message: string) => void;
}

interface FormState {
  ApplicantName: string;
  VPIDNumber: string;
  WhatsAppNumber: string;
  AlternateNumber: string;
  EmailID: string;
  District: string;
  Taluk: string;
  ResidentialAddress: string;
  Gender: string;
  StudentAchievement: string;
  LatestResultPercentage: string;
  TotalScholarshipAmount: string;
  DonorName: string;
  LettersWrittenToDonor: string;
  CourseStudyingApplying: string;
  CurrentCourseYear: string;
  CourseStream: string;
  CollegeName: string;
  CollegeContactNumber: string;
  CollegeType: string;
  ExpectedCollegeFees: string;
  TotalEducationalExpenses: string;
  AccountHolderName: string;
  BankAccountNumber: string;
  BankName: string;
  IFSCCode: string;
  BankBranchName: string;
  ParentsBankBalance: string;
}

const GENDER_OPTIONS = [
  { label: 'Male', value: 'Male' },
  { label: 'Female', value: 'Female' },
  { label: 'Other', value: 'Other' },
];

const DOC_UPLOAD_CONFIG: {
  key: RenewalProfessionalEditFileField;
  pathKey: keyof RawRenewalProfessionalStudent;
  label: string;
  mimeTypes: string[];
}[] = [
  { key: 'LatestMarksheetFile', pathKey: 'LatestMarksheetFilePath', label: 'Latest Marksheet', mimeTypes: ['application/pdf', 'image/*'] },
  { key: 'StudentPassbookFile', pathKey: 'StudentPassbookFilePath', label: 'Student Bank Passbook', mimeTypes: ['application/pdf', 'image/*'] },
  { key: 'StudentSelfieFile', pathKey: 'StudentSelfieFilePath', label: 'Student Selfie / Photo', mimeTypes: ['image/*'] },
  { key: 'CollegeFrontPhotoFile', pathKey: 'CollegeFrontPhotoFilePath', label: 'Photo in Front of College', mimeTypes: ['image/*'] },
  { key: 'FeesReceiptPath', pathKey: 'FeesReceiptPath', label: 'Fee Receipt', mimeTypes: ['application/pdf', 'image/*'] },
  { key: 'ParentsPassbookFile', pathKey: 'ParentsPassbookFilePath', label: 'Parents Bank Passbook', mimeTypes: ['application/pdf', 'image/*'] },
  { key: 'ThankingVideoFile', pathKey: 'ThankingVideoFilePath', label: 'Thanking Video', mimeTypes: ['video/*'] },
];

function toStringVal(v: number | string | null | undefined): string {
  return v === null || v === undefined ? '' : String(v);
}

function dtoToFormState(dto: RawRenewalProfessionalStudent): FormState {
  return {
    ApplicantName: dto.ApplicantName ?? '',
    VPIDNumber: dto.VPIDNumber ?? '',
    WhatsAppNumber: dto.WhatsAppNumber ?? '',
    AlternateNumber: dto.AlternateNumber ?? '',
    EmailID: dto.EmailID ?? '',
    District: dto.District ?? '',
    Taluk: dto.Taluk ?? '',
    ResidentialAddress: dto.ResidentialAddress ?? '',
    Gender: dto.Gender ?? '',
    StudentAchievement: dto.StudentAchievement ?? '',
    LatestResultPercentage: toStringVal(dto.LatestResultPercentage),
    TotalScholarshipAmount: toStringVal(dto.TotalScholarshipAmount),
    DonorName: dto.DonorName ?? '',
    LettersWrittenToDonor: toStringVal(dto.LettersWrittenToDonor),
    CourseStudyingApplying: dto.CourseStudyingApplying ?? '',
    CurrentCourseYear: toStringVal(dto.CurrentCourseYear),
    CourseStream: dto.CourseStream ?? '',
    CollegeName: dto.CollegeName ?? '',
    CollegeContactNumber: dto.CollegeContactNumber ?? '',
    CollegeType: dto.CollegeType ?? '',
    ExpectedCollegeFees: toStringVal(dto.ExpectedCollegeFees),
    TotalEducationalExpenses: toStringVal(dto.TotalEducationalExpenses),
    AccountHolderName: dto.AccountHolderName ?? '',
    BankAccountNumber: dto.BankAccountNumber ?? '',
    BankName: dto.BankName ?? '',
    IFSCCode: dto.IFSCCode ?? '',
    BankBranchName: dto.BankBranchName ?? '',
    ParentsBankBalance: toStringVal(dto.ParentsBankBalance),
  };
}

/**
 * Full edit modal for Professional Renewal records backed by /api/edit-professional-renewal/*.
 */
export default function EditRenewalProfessionalModal({
  visible,
  prId,
  onClose,
  onSaved,
}: EditRenewalProfessionalModalProps) {
  const [form, setForm] = useState<FormState | null>(null);
  const [initialForm, setInitialForm] = useState<FormState | null>(null);
  const [files, setFiles] = useState<
    Partial<Record<RenewalProfessionalEditFileField, DocumentFile>>
  >({});

  const detailQuery = useQuery({
    queryKey: renewalProfessionalEditApi.queryKeys.detail(prId ?? 0),
    queryFn: () => renewalProfessionalEditApi.get(prId!),
    enabled: visible && !!prId,
  });

  const districtsQuery = useQuery({
    queryKey: renewalProfessionalEditApi.queryKeys.districts(),
    queryFn: () => renewalProfessionalEditApi.districts(),
    enabled: visible,
    staleTime: 5 * 60 * 1000,
  });

  const collegeTypesQuery = useQuery({
    queryKey: renewalProfessionalEditApi.queryKeys.collegeTypes(),
    queryFn: () => renewalProfessionalEditApi.collegeTypes(),
    enabled: visible,
    staleTime: 5 * 60 * 1000,
  });

  useEffect(() => {
    if (visible && detailQuery.data) {
      const next = dtoToFormState(detailQuery.data);
      setForm(next);
      setInitialForm(next);
      setFiles({});
    } else if (!visible) {
      setForm(null);
      setInitialForm(null);
      setFiles({});
    }
  }, [visible, detailQuery.data]);

  const updateMutation = useMutation({
    mutationFn: (payload: RenewalProfessionalUpdateRequest) =>
      renewalProfessionalEditApi.update(prId!, payload),
    onSuccess: (res) => {
      onSaved(res.message || 'Professional Renewal Updated Successfully.');
    },
    onError: (err: any) => {
      Alert.alert('Update Failed', err?.message || 'Unable to update Professional Renewal record');
    },
  });

  const setField = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((prev) => (prev ? { ...prev, [key]: value } : prev));
  };

  const handlePickFile = async (
    key: RenewalProfessionalEditFileField,
    mimeTypes: string[]
  ) => {
    const picked = await pickDocument(mimeTypes);
    if (!picked) return;
    setFiles((prev) => ({ ...prev, [key]: picked }));
  };

  const handleSave = () => {
    if (!form || !initialForm || !prId) return;

    if (!form.ApplicantName.trim()) {
      Alert.alert('Validation Error', 'Applicant Name is required.');
      return;
    }

    const intKeys: (keyof FormState)[] = ['LettersWrittenToDonor', 'CurrentCourseYear'];
    const decimalKeys: (keyof FormState)[] = [
      'LatestResultPercentage',
      'TotalScholarshipAmount',
      'ExpectedCollegeFees',
      'TotalEducationalExpenses',
      'ParentsBankBalance',
    ];

    const changedFields: RenewalProfessionalUpdateFields = {};
    for (const key of Object.keys(form) as (keyof FormState)[]) {
      if (form[key] === initialForm[key]) continue;
      const val = form[key];
      if (intKeys.includes(key) || decimalKeys.includes(key)) {
        const str = String(val).trim();
        if (!str) continue;
        const num = Number(str);
        if (!Number.isFinite(num)) {
          Alert.alert('Validation Error', `${key} must be a valid number.`);
          return;
        }
        (changedFields as any)[key] = intKeys.includes(key) ? Math.trunc(num) : num;
        continue;
      }
      (changedFields as any)[key] = val;
    }

    if (Object.keys(changedFields).length === 0 && Object.keys(files).length === 0) {
      Alert.alert('No Changes', 'No fields or documents were modified.');
      return;
    }

    updateMutation.mutate({
      fields: changedFields,
      files: Object.keys(files).length > 0 ? files : undefined,
    });
  };

  const dto = detailQuery.data;

  return (
    <RenewalEditModalSheet
      visible={visible}
      title="Edit Professional Renewal"
      subtitle={dto?.ApplicantName || (prId ? `Record #${prId}` : '')}
      isLoading={
        detailQuery.isLoading ||
        districtsQuery.isLoading ||
        collegeTypesQuery.isLoading ||
        !form
      }
      loadError={detailQuery.error || districtsQuery.error || collegeTypesQuery.error}
      isSaving={updateMutation.isPending}
      onRetry={() => {
        void detailQuery.refetch();
        void districtsQuery.refetch();
        void collegeTypesQuery.refetch();
      }}
      onClose={onClose}
      onSave={handleSave}
    >
      {form && (
        <>
          <RenewalEditSectionTitle title="Personal & Contact" />
          <VPInputField
            label="Applicant Name"
            required
            value={form.ApplicantName}
            onChangeText={(t) => setField('ApplicantName', t)}
          />
          <VPInputField
            label="VPID Number"
            value={form.VPIDNumber}
            onChangeText={(t) => setField('VPIDNumber', t)}
          />
          <VPInputField
            label="Email ID"
            keyboardType="email-address"
            autoCapitalize="none"
            value={form.EmailID}
            onChangeText={(t) => setField('EmailID', t)}
          />
          <VPInputField
            label="WhatsApp Number"
            keyboardType="phone-pad"
            value={form.WhatsAppNumber}
            onChangeText={(t) => setField('WhatsAppNumber', t)}
          />
          <VPInputField
            label="Alternate Number"
            keyboardType="phone-pad"
            value={form.AlternateNumber}
            onChangeText={(t) => setField('AlternateNumber', t)}
          />
          <ModalSelectField
            label="Gender"
            value={form.Gender || undefined}
            options={GENDER_OPTIONS}
            onChange={(v) => setField('Gender', String(v))}
          />

          <RenewalEditSectionTitle title="Address" />
          <ModalSelectField
            label="District"
            value={form.District || undefined}
            options={districtsQuery.data ?? []}
            onChange={(v) => setField('District', String(v))}
          />
          <VPInputField
            label="Taluk"
            value={form.Taluk}
            onChangeText={(t) => setField('Taluk', t)}
          />
          <VPInputField
            label="Residential Address"
            multiline
            value={form.ResidentialAddress}
            onChangeText={(t) => setField('ResidentialAddress', t)}
          />

          <RenewalEditSectionTitle title="Academics & Scholarship" />
          <VPInputField
            label="Latest Result (%)"
            keyboardType="decimal-pad"
            value={form.LatestResultPercentage}
            onChangeText={(t) => setField('LatestResultPercentage', t)}
          />
          <VPInputField
            label="Total Scholarship Amount"
            keyboardType="decimal-pad"
            value={form.TotalScholarshipAmount}
            onChangeText={(t) => setField('TotalScholarshipAmount', t)}
          />
          <VPInputField
            label="Donor Name"
            value={form.DonorName}
            onChangeText={(t) => setField('DonorName', t)}
          />
          <VPInputField
            label="Letters Written to Donor"
            keyboardType="number-pad"
            value={form.LettersWrittenToDonor}
            onChangeText={(t) => setField('LettersWrittenToDonor', t)}
          />
          <VPInputField
            label="Student Achievement"
            multiline
            value={form.StudentAchievement}
            onChangeText={(t) => setField('StudentAchievement', t)}
          />

          <RenewalEditSectionTitle title="College & Fees" />
          <VPInputField
            label="Course Studying / Applying"
            value={form.CourseStudyingApplying}
            onChangeText={(t) => setField('CourseStudyingApplying', t)}
          />
          <VPInputField
            label="Current Course Year"
            keyboardType="number-pad"
            value={form.CurrentCourseYear}
            onChangeText={(t) => setField('CurrentCourseYear', t)}
          />
          <VPInputField
            label="Course Stream"
            value={form.CourseStream}
            onChangeText={(t) => setField('CourseStream', t)}
          />
          <VPInputField
            label="College Name"
            value={form.CollegeName}
            onChangeText={(t) => setField('CollegeName', t)}
          />
          <ModalSelectField
            label="College Type"
            value={form.CollegeType || undefined}
            options={collegeTypesQuery.data ?? []}
            onChange={(v) => setField('CollegeType', String(v))}
          />
          <VPInputField
            label="College Contact Number"
            keyboardType="phone-pad"
            value={form.CollegeContactNumber}
            onChangeText={(t) => setField('CollegeContactNumber', t)}
          />
          <VPInputField
            label="Expected College Fees"
            keyboardType="decimal-pad"
            value={form.ExpectedCollegeFees}
            onChangeText={(t) => setField('ExpectedCollegeFees', t)}
          />
          <VPInputField
            label="Total Educational Expenses"
            keyboardType="decimal-pad"
            value={form.TotalEducationalExpenses}
            onChangeText={(t) => setField('TotalEducationalExpenses', t)}
          />

          <RenewalEditSectionTitle title="Bank Details" />
          <VPInputField
            label="Account Holder Name"
            value={form.AccountHolderName}
            onChangeText={(t) => setField('AccountHolderName', t)}
          />
          <VPInputField
            label="Bank Account Number"
            value={form.BankAccountNumber}
            onChangeText={(t) => setField('BankAccountNumber', t)}
          />
          <VPInputField
            label="Bank Name"
            value={form.BankName}
            onChangeText={(t) => setField('BankName', t)}
          />
          <VPInputField
            label="IFSC Code"
            autoCapitalize="characters"
            value={form.IFSCCode}
            onChangeText={(t) => setField('IFSCCode', t)}
          />
          <VPInputField
            label="Bank Branch Name"
            value={form.BankBranchName}
            onChangeText={(t) => setField('BankBranchName', t)}
          />
          <VPInputField
            label="Parents Bank Balance"
            keyboardType="decimal-pad"
            value={form.ParentsBankBalance}
            onChangeText={(t) => setField('ParentsBankBalance', t)}
          />

          <RenewalEditSectionTitle title="Documents (Optional Replacement)" />
          {DOC_UPLOAD_CONFIG.map((doc) => (
            <RenewalDocUploadRow
              key={doc.key}
              label={doc.label}
              picked={files[doc.key]}
              existingPath={dto?.[doc.pathKey] as string | null | undefined}
              disabled={updateMutation.isPending}
              onPress={() => handlePickFile(doc.key, doc.mimeTypes)}
            />
          ))}
        </>
      )}
    </RenewalEditModalSheet>
  );
}
