import { useMutation, useQuery } from '@tanstack/react-query';
import React, { useEffect, useMemo, useState } from 'react';
import { Alert } from 'react-native';

import {
  renewalPucEditApi,
  RenewalPucUpdateRequest,
} from '@/api/approval/renewalPucEditApi';
import {
  RenewalDocUploadRow,
  RenewalEditModalSheet,
  RenewalEditSectionTitle,
} from '@/components/approval/RenewalEditModalPrimitives';
import ModalSelectField from '@/components/common/ModalSelectField';
import VPDatePickerField from '@/components/common/VPDatePickerField';
import VPInputField from '@/components/common/VPInputField';
import { DocumentFile } from '@/types/documents';
import {
  RawRenewalPucStudent,
  RenewalPucEditFileField,
  RenewalPucUpdateFields,
} from '@/types/renewalApproval';
import { pickDocument } from '@/utils/filePicker';

interface EditRenewalPucModalProps {
  visible: boolean;
  studentId: number | null;
  onClose: () => void;
  onSaved: (message: string) => void;
}

interface FormState {
  ApplicantName: string;
  Email: string;
  VPID: string;
  WhatsApp: string;
  AlternateNumber: string;
  Gender: string;
  DOB: string;
  District?: number;
  Taluk: string;
  Address: string;
  LatestResult: string;
  ScholarshipAmount: string;
  DonorName: string;
  LettersCount: string;
  Achievements: string;
  Course: string;
  CourseYear: string;
  CourseStream: string;
  CollegeName: string;
  CollegeType: string;
  CollegeContact: string;
  CollegeFees: string;
  TotalExpenses: string;
  InvitedToCamp: string;
  AttendedCamp: string;
  CampCount: string;
  CampPlace: string;
  CampDate: string;
  VDSSAttended: string;
  VDSS_Topics: string;
  AccountHolderName: string;
  AccountNumber: string;
  IFSC: string;
  BankName: string;
  BranchName: string;
  ParentBankBalance: string;
  HouseVisitLink: string;
}

const GENDER_OPTIONS = [
  { label: 'Male', value: 'Male' },
  { label: 'Female', value: 'Female' },
  { label: 'Other', value: 'Other' },
];

const YES_NO_OPTIONS = [
  { label: 'Yes', value: 'Yes' },
  { label: 'No', value: 'No' },
];

const DOC_UPLOAD_CONFIG: {
  key: RenewalPucEditFileField;
  pathKey: keyof RawRenewalPucStudent;
  label: string;
  mimeTypes: string[];
}[] = [
  { key: 'Marksheet', pathKey: 'MarksheetPath', label: 'Latest Marksheet', mimeTypes: ['application/pdf', 'image/*'] },
  { key: 'ThankingLetter', pathKey: 'ThankingLetterPath', label: 'Thanking Letter to Donor', mimeTypes: ['application/pdf', 'image/*'] },
  { key: 'Passbook', pathKey: 'PassbookPath', label: 'Bank Passbook', mimeTypes: ['application/pdf', 'image/*'] },
  { key: 'Photo', pathKey: 'PhotoPath', label: 'Student Photo / Selfie', mimeTypes: ['image/*'] },
  { key: 'FeesReceiptPath', pathKey: 'FeesReceiptPath', label: 'Fee Receipt', mimeTypes: ['application/pdf', 'image/*'] },
  { key: 'ThankingVideo', pathKey: 'ThankingVideoPath', label: 'Thanking Video', mimeTypes: ['video/*'] },
];

function toInputDate(raw: string | null | undefined): string {
  if (!raw) return '';
  const match = raw.match(/^(\d{4}-\d{2}-\d{2})/);
  return match ? match[1] : raw;
}

function toStringVal(v: number | string | null | undefined): string {
  return v === null || v === undefined ? '' : String(v);
}

function dtoToFormState(dto: RawRenewalPucStudent): FormState {
  return {
    ApplicantName: dto.ApplicantName ?? '',
    Email: dto.Email ?? '',
    VPID: dto.VPID ?? '',
    WhatsApp: dto.WhatsApp ?? '',
    AlternateNumber: dto.AlternateNumber ?? '',
    Gender: dto.Gender ?? '',
    DOB: toInputDate(dto.DOB),
    District: dto.District ?? undefined,
    Taluk: dto.Taluk ?? '',
    Address: dto.Address ?? '',
    LatestResult: dto.LatestResult ?? '',
    ScholarshipAmount: toStringVal(dto.ScholarshipAmount),
    DonorName: dto.DonorName ?? '',
    LettersCount: toStringVal(dto.LettersCount),
    Achievements: dto.Achievements ?? '',
    Course: dto.Course ?? '',
    CourseYear: dto.CourseYear ?? '',
    CourseStream: dto.CourseStream ?? '',
    CollegeName: dto.CollegeName ?? '',
    CollegeType: dto.CollegeType ?? '',
    CollegeContact: dto.CollegeContact ?? '',
    CollegeFees: toStringVal(dto.CollegeFees),
    TotalExpenses: toStringVal(dto.TotalExpenses),
    InvitedToCamp: dto.InvitedToCamp ?? '',
    AttendedCamp: dto.AttendedCamp ?? '',
    CampCount: toStringVal(dto.CampCount),
    CampPlace: dto.CampPlace ?? '',
    CampDate: toInputDate(dto.CampDate),
    VDSSAttended: dto.VDSSAttended ?? '',
    VDSS_Topics: dto.VDSS_Topics ?? '',
    AccountHolderName: dto.AccountHolderName ?? '',
    AccountNumber: dto.AccountNumber ?? '',
    IFSC: dto.IFSC ?? '',
    BankName: dto.BankName ?? '',
    BranchName: dto.BranchName ?? '',
    ParentBankBalance: toStringVal(dto.ParentBankBalance),
    HouseVisitLink: dto.HouseVisitLink ?? '',
  };
}

/**
 * Full edit modal for Renewal PUC records backed by /api/renewal-puc/*.
 */
export default function EditRenewalPucModal({
  visible,
  studentId,
  onClose,
  onSaved,
}: EditRenewalPucModalProps) {
  const [form, setForm] = useState<FormState | null>(null);
  const [initialForm, setInitialForm] = useState<FormState | null>(null);
  const [files, setFiles] = useState<Partial<Record<RenewalPucEditFileField, DocumentFile>>>({});

  const detailQuery = useQuery({
    queryKey: renewalPucEditApi.queryKeys.detail(studentId ?? 0),
    queryFn: () => renewalPucEditApi.get(studentId!),
    enabled: visible && !!studentId,
  });

  const districtsQuery = useQuery({
    queryKey: renewalPucEditApi.queryKeys.districts(),
    queryFn: () => renewalPucEditApi.districts(),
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
    mutationFn: (payload: RenewalPucUpdateRequest) =>
      renewalPucEditApi.update(studentId!, payload),
    onSuccess: (res) => {
      onSaved(res.message || 'Renewal PUC Updated Successfully');
    },
    onError: (err: any) => {
      Alert.alert('Update Failed', err?.message || 'Unable to update Renewal PUC record');
    },
  });

  const districtOptions = useMemo(
    () =>
      (districtsQuery.data ?? []).map((d) => ({
        label: d.DistrictName,
        value: d.DistrictID,
      })),
    [districtsQuery.data]
  );

  const setField = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((prev) => (prev ? { ...prev, [key]: value } : prev));
  };

  const handlePickFile = async (key: RenewalPucEditFileField, mimeTypes: string[]) => {
    const picked = await pickDocument(mimeTypes);
    if (!picked) return;
    setFiles((prev) => ({ ...prev, [key]: picked }));
  };

  const handleSave = () => {
    if (!form || !initialForm || !studentId) return;

    if (!form.ApplicantName.trim()) {
      Alert.alert('Validation Error', 'Applicant Name is required.');
      return;
    }

    const numericKeys: (keyof FormState)[] = [
      'ScholarshipAmount',
      'LettersCount',
      'CollegeFees',
      'TotalExpenses',
      'ParentBankBalance',
    ];

    const changedFields: RenewalPucUpdateFields = {};
    for (const key of Object.keys(form) as (keyof FormState)[]) {
      if (form[key] === initialForm[key]) continue;
      const val = form[key];
      if (key === 'CampDate' && !String(val).trim()) {
        // Avoid sending empty CampDate because controller turns "" into DateTime.MinValue
        continue;
      }
      if (numericKeys.includes(key)) {
        const str = String(val).trim();
        if (!str) continue;
        const num = Number(str);
        if (!Number.isFinite(num)) {
          Alert.alert('Validation Error', `${key} must be a valid number.`);
          return;
        }
        (changedFields as any)[key] = key === 'LettersCount' ? Math.trunc(num) : num;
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
      title="Edit PUC Renewal"
      subtitle={dto?.ApplicantName || (studentId ? `Record #${studentId}` : '')}
      isLoading={detailQuery.isLoading || districtsQuery.isLoading || !form}
      loadError={detailQuery.error || districtsQuery.error}
      isSaving={updateMutation.isPending}
      onRetry={() => {
        void detailQuery.refetch();
        void districtsQuery.refetch();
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
            label="VPID"
            value={form.VPID}
            onChangeText={(t) => setField('VPID', t)}
          />
          <VPInputField
            label="Email"
            keyboardType="email-address"
            autoCapitalize="none"
            value={form.Email}
            onChangeText={(t) => setField('Email', t)}
          />
          <VPInputField
            label="WhatsApp Number"
            keyboardType="phone-pad"
            value={form.WhatsApp}
            onChangeText={(t) => setField('WhatsApp', t)}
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
          <VPDatePickerField
            label="Date of Birth"
            value={form.DOB}
            onChange={(d) =>
              setField('DOB', d instanceof Date ? d.toISOString().slice(0, 10) : String(d))
            }
          />

          <RenewalEditSectionTitle title="Address" />
          <ModalSelectField
            label="District"
            value={form.District}
            options={districtOptions}
            onChange={(v) => setField('District', Number(v))}
          />
          <VPInputField
            label="Taluk"
            value={form.Taluk}
            onChangeText={(t) => setField('Taluk', t)}
          />
          <VPInputField
            label="Residential Address"
            multiline
            value={form.Address}
            onChangeText={(t) => setField('Address', t)}
          />

          <RenewalEditSectionTitle title="Academics & Scholarship" />
          <VPInputField
            label="Latest Result"
            value={form.LatestResult}
            onChangeText={(t) => setField('LatestResult', t)}
          />
          <VPInputField
            label="Last Year Scholarship Amount"
            keyboardType="decimal-pad"
            value={form.ScholarshipAmount}
            onChangeText={(t) => setField('ScholarshipAmount', t)}
          />
          <VPInputField
            label="Last Year Donor Name"
            value={form.DonorName}
            onChangeText={(t) => setField('DonorName', t)}
          />
          <VPInputField
            label="Letters Written to Donor"
            keyboardType="number-pad"
            value={form.LettersCount}
            onChangeText={(t) => setField('LettersCount', t)}
          />
          <VPInputField
            label="Achievements"
            multiline
            value={form.Achievements}
            onChangeText={(t) => setField('Achievements', t)}
          />

          <RenewalEditSectionTitle title="College & Expenses" />
          <VPInputField
            label="Course"
            value={form.Course}
            onChangeText={(t) => setField('Course', t)}
          />
          <VPInputField
            label="Course Year"
            value={form.CourseYear}
            onChangeText={(t) => setField('CourseYear', t)}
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
          <VPInputField
            label="College Type"
            value={form.CollegeType}
            onChangeText={(t) => setField('CollegeType', t)}
          />
          <VPInputField
            label="College Contact"
            keyboardType="phone-pad"
            value={form.CollegeContact}
            onChangeText={(t) => setField('CollegeContact', t)}
          />
          <VPInputField
            label="Expected College Fees"
            keyboardType="decimal-pad"
            value={form.CollegeFees}
            onChangeText={(t) => setField('CollegeFees', t)}
          />
          <VPInputField
            label="Total Educational Expenses"
            keyboardType="decimal-pad"
            value={form.TotalExpenses}
            onChangeText={(t) => setField('TotalExpenses', t)}
          />

          <RenewalEditSectionTitle title="Camp & VDSS Details" />
          <ModalSelectField
            label="Invited to Camp"
            value={form.InvitedToCamp || undefined}
            options={YES_NO_OPTIONS}
            onChange={(v) => setField('InvitedToCamp', String(v))}
          />
          <ModalSelectField
            label="Attended Camp"
            value={form.AttendedCamp || undefined}
            options={YES_NO_OPTIONS}
            onChange={(v) => setField('AttendedCamp', String(v))}
          />
          <VPInputField
            label="Camp Count"
            value={form.CampCount}
            onChangeText={(t) => setField('CampCount', t)}
          />
          <VPInputField
            label="Camp Place"
            value={form.CampPlace}
            onChangeText={(t) => setField('CampPlace', t)}
          />
          <VPDatePickerField
            label="Camp Date"
            value={form.CampDate}
            onChange={(d) =>
              setField('CampDate', d instanceof Date ? d.toISOString().slice(0, 10) : String(d))
            }
          />
          <ModalSelectField
            label="VDSS Attended"
            value={form.VDSSAttended || undefined}
            options={YES_NO_OPTIONS}
            onChange={(v) => setField('VDSSAttended', String(v))}
          />
          <VPInputField
            label="VDSS Topics"
            value={form.VDSS_Topics}
            onChangeText={(t) => setField('VDSS_Topics', t)}
          />

          <RenewalEditSectionTitle title="Bank Details" />
          <VPInputField
            label="Account Holder Name"
            value={form.AccountHolderName}
            onChangeText={(t) => setField('AccountHolderName', t)}
          />
          <VPInputField
            label="Account Number"
            value={form.AccountNumber}
            onChangeText={(t) => setField('AccountNumber', t)}
          />
          <VPInputField
            label="IFSC Code"
            autoCapitalize="characters"
            value={form.IFSC}
            onChangeText={(t) => setField('IFSC', t)}
          />
          <VPInputField
            label="Bank Name"
            value={form.BankName}
            onChangeText={(t) => setField('BankName', t)}
          />
          <VPInputField
            label="Branch Name"
            value={form.BranchName}
            onChangeText={(t) => setField('BranchName', t)}
          />
          <VPInputField
            label="Parents Bank Balance"
            keyboardType="decimal-pad"
            value={form.ParentBankBalance}
            onChangeText={(t) => setField('ParentBankBalance', t)}
          />

          <RenewalEditSectionTitle title="Documents & Visit Link" />
          <VPInputField
            label="House Visit Link"
            autoCapitalize="none"
            value={form.HouseVisitLink}
            onChangeText={(t) => setField('HouseVisitLink', t)}
          />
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
