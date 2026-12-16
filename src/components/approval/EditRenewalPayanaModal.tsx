import { useMutation, useQuery } from '@tanstack/react-query';
import React, { useEffect, useState } from 'react';
import { Alert } from 'react-native';

import {
  renewalPayanaEditApi,
  RenewalPayanaUpdateRequest,
} from '@/api/approval/renewalPayanaEditApi';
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
  RawRenewalPayanaStudent,
  RenewalPayanaEditFileField,
  RenewalPayanaEditOption,
  RenewalPayanaUpdateFields,
} from '@/types/renewalApproval';
import { pickDocument } from '@/utils/filePicker';

interface EditRenewalPayanaModalProps {
  visible: boolean;
  payanaId: number | null;
  onClose: () => void;
  onSaved: (message: string) => void;
}

interface FormState {
  StudentName: string;
  PayanaId: string;
  EmailId: string;
  PrimaryNumber: string;
  AlternateNumber: string;
  DateOfBirth: string;
  District: string;
  OtherDistrict: string;
  Taluk: string;
  Place: string;
  Caste: string;
  ResidentialAddress: string;
  CurrentAddress: string;
  FatherOccupation: string;
  MotherOccupation: string;
  OtherOccupation: string;
  FamilyIncome: string;
  BankBalance: string;
  CollegeName: string;
  CollegeType: string;
  CollegeContact: string;
  CourseS: string;
  CourseStream: string;
  Percentage: string;
  CET_NEET_Rank: string;
  AnnualFees: string;
  TotalExpenses: string;
  Achievement: string;
  ScholarshipAmount: string;
  DonorName: string;
  LettersWritten: string;
  InvitedToCamp: string;
  AttendedCamp: string;
  CampCount: string;
  CampPlace: string;
  VDSSAttended: string;
  VDSS_Topics: string;
  HouseVisitLink: string;
  AccountHolder: string;
  AccountNumber: string;
  BankName: string;
  IFSC: string;
  Branch: string;
}

const YES_NO_OPTIONS = [
  { label: 'Yes', value: 'Yes' },
  { label: 'No', value: 'No' },
];

const DOC_UPLOAD_CONFIG: {
  key: RenewalPayanaEditFileField;
  label: string;
  mimeTypes: string[];
}[] = [
  { key: 'MarksheetFile', label: 'Latest Marksheet', mimeTypes: ['application/pdf', 'image/*'] },
  { key: 'FeesReceiptFile', label: 'Fee Receipt', mimeTypes: ['application/pdf', 'image/*'] },
  { key: 'PassbookFile', label: 'Bank Passbook', mimeTypes: ['application/pdf', 'image/*'] },
  { key: 'SelfieFile', label: 'Student Selfie / Photo', mimeTypes: ['image/*'] },
  { key: 'AadhaarFile', label: 'Aadhaar Card', mimeTypes: ['application/pdf', 'image/*'] },
];

function toStringVal(v: number | string | null | undefined): string {
  return v === null || v === undefined ? '' : String(v);
}

function toIsoDate(v: string | null | undefined): string {
  if (!v) return '';
  const trimmed = String(v).trim();
  const isoMatch = trimmed.match(/^(\d{4}-\d{2}-\d{2})/);
  if (isoMatch) return isoMatch[1];
  const parsed = new Date(trimmed);
  if (!Number.isNaN(parsed.getTime())) {
    return parsed.toISOString().slice(0, 10);
  }
  return trimmed;
}

function resolveOptionValue(
  rawValue: number | string | null | undefined,
  fallbackName: string | null | undefined,
  options?: RenewalPayanaEditOption[]
): string {
  const rawStr = toStringVal(rawValue).trim();
  if (options && options.length > 0) {
    const byVal = options.find((o) => String(o.value) === rawStr);
    if (byVal) return String(byVal.value);
    const nameStr = String(fallbackName ?? '').trim().toLowerCase();
    if (nameStr) {
      const byLabel = options.find((o) => o.label.trim().toLowerCase() === nameStr);
      if (byLabel) return String(byLabel.value);
    }
  }
  return rawStr;
}

function dtoToFormState(
  dto: RawRenewalPayanaStudent,
  options?: {
    districts?: RenewalPayanaEditOption[];
    areaTypes?: RenewalPayanaEditOption[];
    castes?: RenewalPayanaEditOption[];
    collegeTypes?: RenewalPayanaEditOption[];
  }
): FormState {
  return {
    StudentName: dto.StudentName ?? '',
    PayanaId: dto.PayanaId ?? '',
    EmailId: dto.EmailId ?? '',
    PrimaryNumber: dto.PrimaryNumber ?? '',
    AlternateNumber: dto.AlternateNumber ?? '',
    DateOfBirth: toIsoDate(dto.DateOfBirth),
    District: resolveOptionValue(dto.District, dto.DistrictName, options?.districts),
    OtherDistrict: dto.OtherDistrict ?? '',
    Taluk: dto.Taluk ?? '',
    Place: resolveOptionValue(dto.Place, dto.AreaTypeName, options?.areaTypes),
    Caste: resolveOptionValue(dto.Caste, dto.CategoryName, options?.castes),
    ResidentialAddress: dto.ResidentialAddress ?? '',
    CurrentAddress: dto.CurrentAddress ?? '',
    FatherOccupation: dto.FatherOccupation ?? '',
    MotherOccupation: dto.MotherOccupation ?? '',
    OtherOccupation: dto.OtherOccupation ?? '',
    FamilyIncome: toStringVal(dto.FamilyIncome),
    BankBalance: toStringVal(dto.BankBalance),
    CollegeName: dto.CollegeName ?? '',
    CollegeType: resolveOptionValue(dto.CollegeType, dto.CollegeTypeName, options?.collegeTypes),
    CollegeContact: dto.CollegeContact ?? '',
    CourseS: dto.CourseS ?? '',
    CourseStream: dto.CourseStream ?? '',
    Percentage: toStringVal(dto.Percentage),
    CET_NEET_Rank: dto.CET_NEET_Rank ?? '',
    AnnualFees: toStringVal(dto.AnnualFees),
    TotalExpenses: toStringVal(dto.TotalExpenses),
    Achievement: dto.Achievement ?? '',
    ScholarshipAmount: toStringVal(dto.ScholarshipAmount),
    DonorName: dto.DonorName ?? '',
    LettersWritten: toStringVal(dto.LettersWritten),
    InvitedToCamp: dto.InvitedToCamp ?? '',
    AttendedCamp: dto.AttendedCamp ?? '',
    CampCount: toStringVal(dto.CampCount),
    CampPlace: dto.CampPlace ?? '',
    VDSSAttended: dto.VDSSAttended ?? '',
    VDSS_Topics: dto.VDSS_Topics ?? '',
    HouseVisitLink: dto.HouseVisitLink ?? '',
    AccountHolder: dto.AccountHolder ?? '',
    AccountNumber: dto.AccountNumber ?? '',
    BankName: dto.BankName ?? '',
    IFSC: dto.IFSC ?? '',
    Branch: dto.Branch ?? '',
  };
}

/**
 * Full edit modal for Payana Renewal records backed by /api/edit-renewal-payana/*.
 */
export default function EditRenewalPayanaModal({
  visible,
  payanaId,
  onClose,
  onSaved,
}: EditRenewalPayanaModalProps) {
  const [form, setForm] = useState<FormState | null>(null);
  const [initialForm, setInitialForm] = useState<FormState | null>(null);
  const [files, setFiles] = useState<Partial<Record<RenewalPayanaEditFileField, DocumentFile>>>({});

  const detailQuery = useQuery({
    queryKey: renewalPayanaEditApi.queryKeys.detail(payanaId ?? 0),
    queryFn: () => renewalPayanaEditApi.get(payanaId!),
    enabled: visible && !!payanaId,
  });

  const dropdownsQuery = useQuery({
    queryKey: renewalPayanaEditApi.queryKeys.dropdowns(),
    queryFn: () => renewalPayanaEditApi.dropdowns(),
    enabled: visible,
    staleTime: 5 * 60 * 1000,
  });

  useEffect(() => {
    if (visible && detailQuery.data) {
      const next = dtoToFormState(detailQuery.data, dropdownsQuery.data);
      setForm(next);
      setInitialForm(next);
      setFiles({});
    } else if (!visible) {
      setForm(null);
      setInitialForm(null);
      setFiles({});
    }
  }, [visible, detailQuery.data, dropdownsQuery.data]);

  const updateMutation = useMutation({
    mutationFn: (payload: RenewalPayanaUpdateRequest) =>
      renewalPayanaEditApi.update(payanaId!, payload),
    onSuccess: (res) => {
      onSaved(res.message || 'Payana Renewal Updated Successfully.');
    },
    onError: (err: any) => {
      Alert.alert('Update Failed', err?.message || 'Unable to update Payana Renewal record');
    },
  });

  const setField = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((prev) => (prev ? { ...prev, [key]: value } : prev));
  };

  const handlePickFile = async (
    key: RenewalPayanaEditFileField,
    mimeTypes: string[]
  ) => {
    const picked = await pickDocument(mimeTypes);
    if (!picked) return;
    setFiles((prev) => ({ ...prev, [key]: picked }));
  };

  const handleSave = () => {
    if (!form || !initialForm || !payanaId) return;

    if (!form.StudentName.trim()) {
      Alert.alert('Validation Error', 'Student Name is required.');
      return;
    }

    const intKeys: (keyof FormState)[] = ['LettersWritten', 'CampCount'];
    const decimalKeys: (keyof FormState)[] = [
      'FamilyIncome',
      'BankBalance',
      'AnnualFees',
      'TotalExpenses',
      'ScholarshipAmount',
      'Percentage',
    ];

    const changedFields: RenewalPayanaUpdateFields = {};
    for (const key of Object.keys(form) as (keyof FormState)[]) {
      if (form[key] === initialForm[key]) continue;
      const val = String(form[key]).trim();
      // Backend ignores empty text fields and asks callers not to send unnecessary fields
      if (!val) continue;

      if (intKeys.includes(key) || decimalKeys.includes(key)) {
        const num = Number(val);
        if (!Number.isFinite(num)) {
          Alert.alert('Validation Error', `${key} must be a valid number.`);
          return;
        }
        (changedFields as any)[key] = intKeys.includes(key) ? Math.trunc(num) : num;
        continue;
      }

      (changedFields as any)[key] = form[key];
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
  const dropdowns = dropdownsQuery.data;

  return (
    <RenewalEditModalSheet
      visible={visible}
      title="Edit Payana Renewal"
      subtitle={dto?.StudentName || (payanaId ? `Record #${payanaId}` : '')}
      isLoading={detailQuery.isLoading || dropdownsQuery.isLoading || !form}
      loadError={detailQuery.error || dropdownsQuery.error}
      isSaving={updateMutation.isPending}
      onRetry={() => {
        void detailQuery.refetch();
        void dropdownsQuery.refetch();
      }}
      onClose={onClose}
      onSave={handleSave}
    >
      {form && (
        <>
          <RenewalEditSectionTitle title="Personal & Contact" />
          <VPInputField
            label="Student Name"
            required
            value={form.StudentName}
            onChangeText={(t) => setField('StudentName', t)}
          />
          <VPInputField
            label="Payana ID"
            value={form.PayanaId}
            onChangeText={(t) => setField('PayanaId', t)}
          />
          <VPInputField
            label="Email ID"
            keyboardType="email-address"
            autoCapitalize="none"
            value={form.EmailId}
            onChangeText={(t) => setField('EmailId', t)}
          />
          <VPInputField
            label="Primary Number"
            keyboardType="phone-pad"
            value={form.PrimaryNumber}
            onChangeText={(t) => setField('PrimaryNumber', t)}
          />
          <VPInputField
            label="Alternate Number"
            keyboardType="phone-pad"
            value={form.AlternateNumber}
            onChangeText={(t) => setField('AlternateNumber', t)}
          />
          <VPDatePickerField
            label="Date of Birth"
            value={form.DateOfBirth}
            onChange={(d) =>
              setField(
                'DateOfBirth',
                d instanceof Date ? d.toISOString().slice(0, 10) : String(d)
              )
            }
          />
          {dropdowns && dropdowns.castes.length > 0 ? (
            <ModalSelectField
              label="Caste / Category"
              value={form.Caste || undefined}
              options={dropdowns.castes.map((c) => ({
                label: c.label,
                value: String(c.value),
              }))}
              onChange={(v) => setField('Caste', String(v))}
            />
          ) : (
            <VPInputField
              label="Caste / Category"
              value={form.Caste}
              onChangeText={(t) => setField('Caste', t)}
            />
          )}
          {dropdowns && dropdowns.areaTypes.length > 0 ? (
            <ModalSelectField
              label="Area Type / Place"
              value={form.Place || undefined}
              options={dropdowns.areaTypes.map((a) => ({
                label: a.label,
                value: String(a.value),
              }))}
              onChange={(v) => setField('Place', String(v))}
            />
          ) : (
            <VPInputField
              label="Area Type / Place"
              value={form.Place}
              onChangeText={(t) => setField('Place', t)}
            />
          )}
          {dropdowns && dropdowns.districts.length > 0 ? (
            <ModalSelectField
              label="District"
              value={form.District || undefined}
              options={dropdowns.districts.map((d) => ({
                label: d.label,
                value: String(d.value),
              }))}
              onChange={(v) => setField('District', String(v))}
            />
          ) : (
            <VPInputField
              label="District"
              value={form.District}
              onChangeText={(t) => setField('District', t)}
            />
          )}
          <VPInputField
            label="Other District"
            value={form.OtherDistrict}
            onChangeText={(t) => setField('OtherDistrict', t)}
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
          <VPInputField
            label="Current Address"
            multiline
            value={form.CurrentAddress}
            onChangeText={(t) => setField('CurrentAddress', t)}
          />

          <RenewalEditSectionTitle title="Family & Financial Details" />
          <VPInputField
            label="Father's Occupation"
            value={form.FatherOccupation}
            onChangeText={(t) => setField('FatherOccupation', t)}
          />
          <VPInputField
            label="Mother's Occupation"
            value={form.MotherOccupation}
            onChangeText={(t) => setField('MotherOccupation', t)}
          />
          <VPInputField
            label="Other Occupation"
            value={form.OtherOccupation}
            onChangeText={(t) => setField('OtherOccupation', t)}
          />
          <VPInputField
            label="Family Income (Annual)"
            keyboardType="decimal-pad"
            value={form.FamilyIncome}
            onChangeText={(t) => setField('FamilyIncome', t)}
          />
          <VPInputField
            label="Parents Bank Balance"
            keyboardType="decimal-pad"
            value={form.BankBalance}
            onChangeText={(t) => setField('BankBalance', t)}
          />

          <RenewalEditSectionTitle title="Academic & College Details" />
          <VPInputField
            label="College Name"
            value={form.CollegeName}
            onChangeText={(t) => setField('CollegeName', t)}
          />
          {dropdowns && dropdowns.collegeTypes.length > 0 ? (
            <ModalSelectField
              label="College Type"
              value={form.CollegeType || undefined}
              options={dropdowns.collegeTypes.map((c) => ({
                label: c.label,
                value: String(c.value),
              }))}
              onChange={(v) => setField('CollegeType', String(v))}
            />
          ) : (
            <VPInputField
              label="College Type"
              value={form.CollegeType}
              onChangeText={(t) => setField('CollegeType', t)}
            />
          )}
          <VPInputField
            label="College Contact"
            keyboardType="phone-pad"
            value={form.CollegeContact}
            onChangeText={(t) => setField('CollegeContact', t)}
          />
          <VPInputField
            label="Course Studying"
            value={form.CourseS}
            onChangeText={(t) => setField('CourseS', t)}
          />
          <VPInputField
            label="Course Stream"
            value={form.CourseStream}
            onChangeText={(t) => setField('CourseStream', t)}
          />
          <VPInputField
            label="Percentage (%)"
            keyboardType="decimal-pad"
            value={form.Percentage}
            onChangeText={(t) => setField('Percentage', t)}
          />
          <VPInputField
            label="CET / NEET Rank"
            value={form.CET_NEET_Rank}
            onChangeText={(t) => setField('CET_NEET_Rank', t)}
          />
          <VPInputField
            label="Annual Fees"
            keyboardType="decimal-pad"
            value={form.AnnualFees}
            onChangeText={(t) => setField('AnnualFees', t)}
          />
          <VPInputField
            label="Total Expenses"
            keyboardType="decimal-pad"
            value={form.TotalExpenses}
            onChangeText={(t) => setField('TotalExpenses', t)}
          />
          <VPInputField
            label="Achievements"
            multiline
            value={form.Achievement}
            onChangeText={(t) => setField('Achievement', t)}
          />

          <RenewalEditSectionTitle title="Scholarship, Camp & VDSS" />
          <VPInputField
            label="Scholarship Amount"
            keyboardType="decimal-pad"
            value={form.ScholarshipAmount}
            onChangeText={(t) => setField('ScholarshipAmount', t)}
          />
          <VPInputField
            label="Donor Name"
            value={form.DonorName}
            onChangeText={(t) => setField('DonorName', t)}
          />
          <VPInputField
            label="Letters Written to Donor"
            keyboardType="number-pad"
            value={form.LettersWritten}
            onChangeText={(t) => setField('LettersWritten', t)}
          />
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
            keyboardType="number-pad"
            value={form.CampCount}
            onChangeText={(t) => setField('CampCount', t)}
          />
          <VPInputField
            label="Camp Place"
            value={form.CampPlace}
            onChangeText={(t) => setField('CampPlace', t)}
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
          <VPInputField
            label="House Visit Link"
            autoCapitalize="none"
            value={form.HouseVisitLink}
            onChangeText={(t) => setField('HouseVisitLink', t)}
          />

          <RenewalEditSectionTitle title="Bank Account Details" />
          <VPInputField
            label="Account Holder Name"
            value={form.AccountHolder}
            onChangeText={(t) => setField('AccountHolder', t)}
          />
          <VPInputField
            label="Account Number"
            value={form.AccountNumber}
            onChangeText={(t) => setField('AccountNumber', t)}
          />
          <VPInputField
            label="Bank Name"
            value={form.BankName}
            onChangeText={(t) => setField('BankName', t)}
          />
          <VPInputField
            label="IFSC Code"
            autoCapitalize="characters"
            value={form.IFSC}
            onChangeText={(t) => setField('IFSC', t)}
          />
          <VPInputField
            label="Branch Name"
            value={form.Branch}
            onChangeText={(t) => setField('Branch', t)}
          />

          <RenewalEditSectionTitle title="Documents (Optional Replacements)" />
          {DOC_UPLOAD_CONFIG.map((doc) => (
            <RenewalDocUploadRow
              key={doc.key}
              label={doc.label}
              picked={files[doc.key]}
              existingPath={dto ? (dto[doc.key] as string | null | undefined) : null}
              disabled={updateMutation.isPending}
              onPress={() => handlePickFile(doc.key, doc.mimeTypes)}
            />
          ))}
        </>
      )}
    </RenewalEditModalSheet>
  );
}
