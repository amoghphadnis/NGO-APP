import { Ionicons } from '@expo/vector-icons';
import { useMutation, useQuery } from '@tanstack/react-query';
import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

import { professionalEditApi } from '@/api/professionalEditApi';
import ModalSelectField from '@/components/common/ModalSelectField';
import VPDatePickerField from '@/components/common/VPDatePickerField';
import VPInputField from '@/components/common/VPInputField';
import { colors } from '@/theme/colors';
import { withInterFontStyles } from '@/theme/interFont';
import { platform } from '@/theme/platform';
import { spacing } from '@/theme/spacing';
import { DocumentFile } from '@/types/documents';
import {
  IdNameDto,
  NewProfessionalFileField,
  NewProfessionalStudentDto,
  NewProfessionalUpdateFields,
} from '@/types/editStudents';
import { pickDocument } from '@/utils/filePicker';

interface EditProfessionalStudentModalProps {
  visible: boolean;
  applicationId: number | null;
  onClose: () => void;
  onSaved: (message: string) => void;
}

interface FormState {
  StudentName: string;
  DOB: string;
  GenderID?: number;
  ContactNumber: string;
  AlternateNumber: string;
  Email: string;
  ResidentialAddress: string;
  GoogleMapLink: string;
  AreaTypeID?: number;
  DistrictID?: number;
  OtherDistrict: string;
  CasteCategoryID?: number;
  FatherName: string;
  FatherOccupationID?: number;
  MotherName: string;
  MotherOccupationID?: number;
  FamilyMembers: string;
  HouseTypeID?: number;
  MonthlyRent: string;
  FamilyIncome: string;
  PUPercentage: string;
  CETRank: string;
  NEETRank: string;
  CourseApplying: string;
  CourseStream: string;
}

const DOC_UPLOAD_CONFIG: {
  key: NewProfessionalFileField;
  pathKey: keyof NewProfessionalStudentDto;
  label: string;
  mimeTypes: string[];
}[] = [
  { key: 'StudentSelfie', pathKey: 'StudentSelfiePath', label: 'Student Selfie', mimeTypes: ['image/*'] },
  {
    key: 'CETNEETRankSheet',
    pathKey: 'CETNEETRankSheetPath',
    label: 'CET / NEET Rank Sheet',
    mimeTypes: ['application/pdf', 'image/*'],
  },
  {
    key: 'DwellingUnitPhoto',
    pathKey: 'DwellingUnitPhotoPath',
    label: 'Dwelling Unit Photo',
    mimeTypes: ['image/*'],
  },
  {
    key: 'MarksSheet12',
    pathKey: 'MarksSheet12Path',
    label: '12th Marks Sheet',
    mimeTypes: ['application/pdf', 'image/*'],
  },
  {
    key: 'RequestLetter',
    pathKey: 'RequestLetterPath',
    label: 'Request Letter',
    mimeTypes: ['application/pdf', 'image/*'],
  },
  { key: 'HouseVideo', pathKey: 'HouseVideoPath', label: 'House Video', mimeTypes: ['video/*'] },
  {
    key: 'ElectricityBill',
    pathKey: 'ElectricityBillPath',
    label: 'Electricity Bill',
    mimeTypes: ['application/pdf', 'image/*'],
  },
  {
    key: 'IncomeCertificate',
    pathKey: 'IncomeCertificatePath',
    label: 'Income Certificate',
    mimeTypes: ['application/pdf', 'image/*'],
  },
  {
    key: 'RationCard',
    pathKey: 'RationCardPath',
    label: 'Ration Card',
    mimeTypes: ['application/pdf', 'image/*'],
  },
];

function toInputDate(raw: string | null | undefined): string {
  if (!raw) return '';
  const match = raw.match(/^(\d{4}-\d{2}-\d{2})/);
  return match ? match[1] : raw;
}

function toStringVal(v: number | string | null | undefined): string {
  return v === null || v === undefined ? '' : String(v);
}

function dtoToFormState(dto: NewProfessionalStudentDto): FormState {
  return {
    StudentName: dto.StudentName ?? '',
    DOB: toInputDate(dto.DOB),
    GenderID: dto.GenderID ?? undefined,
    ContactNumber: dto.ContactNumber ?? '',
    AlternateNumber: dto.AlternateNumber ?? '',
    Email: dto.Email ?? '',
    ResidentialAddress: dto.ResidentialAddress ?? '',
    GoogleMapLink: dto.GoogleMapLink ?? '',
    AreaTypeID: dto.AreaTypeID ?? undefined,
    DistrictID: dto.DistrictID ?? undefined,
    OtherDistrict: dto.OtherDistrict ?? '',
    CasteCategoryID: dto.CasteCategoryID ?? undefined,
    FatherName: dto.FatherName ?? '',
    FatherOccupationID: dto.FatherOccupationID ?? undefined,
    MotherName: dto.MotherName ?? '',
    MotherOccupationID: dto.MotherOccupationID ?? undefined,
    FamilyMembers: toStringVal(dto.FamilyMembers),
    HouseTypeID: dto.HouseTypeID ?? undefined,
    MonthlyRent: toStringVal(dto.MonthlyRent),
    FamilyIncome: toStringVal(dto.FamilyIncome),
    PUPercentage: toStringVal(dto.PUPercentage),
    CETRank: toStringVal(dto.CETRank),
    NEETRank: toStringVal(dto.NEETRank),
    CourseApplying: dto.CourseApplying ?? '',
    CourseStream: dto.CourseStream ?? '',
  };
}

function toSelectOptions(list: IdNameDto[] = []) {
  return list.map((item: any) => ({
    label: String(item.name ?? item.Name ?? item.Text ?? ''),
    value: Number(item.id ?? item.Id ?? item.Value ?? 0),
  }));
}

/**
 * Full edit modal for New Professional students backed by /api/edit-new-professional-student/*.
 */
export default function EditProfessionalStudentModal({
  visible,
  applicationId,
  onClose,
  onSaved,
}: EditProfessionalStudentModalProps) {
  const [form, setForm] = useState<FormState | null>(null);
  const [initialForm, setInitialForm] = useState<FormState | null>(null);
  const [files, setFiles] = useState<Partial<Record<NewProfessionalFileField, DocumentFile>>>({});

  const detailQuery = useQuery({
    queryKey: professionalEditApi.queryKeys.detail(applicationId ?? 0),
    queryFn: () => professionalEditApi.get(applicationId!),
    enabled: visible && !!applicationId,
  });

  const dropdownsQuery = useQuery({
    queryKey: professionalEditApi.queryKeys.dropdowns(),
    queryFn: () => professionalEditApi.dropdowns(),
    enabled: visible,
    staleTime: 5 * 60 * 1000,
  });

  useEffect(() => {
    if (visible && detailQuery.data?.data) {
      const next = dtoToFormState(detailQuery.data.data);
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
    mutationFn: (payload: {
      fields: NewProfessionalUpdateFields;
      files?: Partial<Record<NewProfessionalFileField, DocumentFile>>;
    }) =>
      professionalEditApi.update({
        applicationId: applicationId!,
        fields: payload.fields,
        files: payload.files,
      }),
    onSuccess: (res) => {
      if (res.success === false) {
        Alert.alert('Update Failed', res.message || 'Unable to update application');
        return;
      }
      onSaved(res.message || 'Student updated successfully');
    },
    onError: (err: any) => {
      Alert.alert('Update Failed', err?.message || 'Unable to update student details');
    },
  });

  const dd = dropdownsQuery.data;
  const options = useMemo(
    () => ({
      genders: toSelectOptions(dd?.genders),
      areas: toSelectOptions(dd?.areas),
      districts: toSelectOptions(dd?.districts),
      castes: toSelectOptions(dd?.castes),
      fatherOccupations: toSelectOptions(dd?.fatherOccupations),
      motherOccupations: toSelectOptions(dd?.motherOccupations),
      houseTypes: toSelectOptions(dd?.houseTypes),
    }),
    [dd]
  );

  const setField = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((prev) => (prev ? { ...prev, [key]: value } : prev));
  };

  const handlePickFile = async (key: NewProfessionalFileField, mimeTypes: string[]) => {
    const picked = await pickDocument(mimeTypes);
    if (!picked) return;
    setFiles((prev) => ({ ...prev, [key]: picked }));
  };

  const handleSave = () => {
    if (!form || !initialForm || !applicationId) return;

    if (!form.StudentName.trim()) {
      Alert.alert('Validation Error', 'Student Name is required.');
      return;
    }

    const numericFields = new Set<keyof FormState>([
      'FamilyMembers',
      'MonthlyRent',
      'FamilyIncome',
      'PUPercentage',
      'CETRank',
      'NEETRank',
    ]);

    const changedFields: NewProfessionalUpdateFields = {};
    (Object.keys(form) as (keyof FormState)[]).forEach((key) => {
      if (form[key] !== initialForm[key]) {
        const val = form[key];
        if (numericFields.has(key)) {
          const str = String(val).trim();
          if (str === '') {
            (changedFields as any)[key] = null;
          } else {
            const num = Number(str);
            if (!Number.isFinite(num)) return;
            (changedFields as any)[key] = num;
          }
        } else {
          (changedFields as any)[key] = val;
        }
      }
    });

    if (Object.keys(changedFields).length === 0 && Object.keys(files).length === 0) {
      Alert.alert('No Changes', 'No fields or documents were modified.');
      return;
    }

    updateMutation.mutate({
      fields: changedFields,
      files: Object.keys(files).length > 0 ? files : undefined,
    });
  };

  const isLoading = detailQuery.isLoading || dropdownsQuery.isLoading;
  const loadError = detailQuery.error || dropdownsQuery.error;
  const studentDto = detailQuery.data?.data;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={onClose}
    >
      <SafeAreaProvider>
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <View style={styles.headerTitleCol}>
              <Text style={styles.title}>Edit Professional Student</Text>
              <Text style={styles.subtitle} numberOfLines={1}>
                {studentDto?.StudentName || (applicationId ? `Application #${applicationId}` : '')}
              </Text>
            </View>
            <TouchableOpacity
              onPress={onClose}
              style={styles.closeBtn}
              disabled={updateMutation.isPending}
              accessibilityLabel="Close edit modal"
            >
              <Ionicons name="close" size={22} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>

          {isLoading || !form ? (
            <View style={styles.centerBox}>
              {loadError ? (
                <>
                  <Ionicons name="alert-circle-outline" size={40} color={colors.error} />
                  <Text style={styles.errorText}>
                    {(loadError as any)?.message || 'Failed to load student details'}
                  </Text>
                  <TouchableOpacity
                    style={styles.retryBtn}
                    onPress={() => {
                      void detailQuery.refetch();
                      void dropdownsQuery.refetch();
                    }}
                  >
                    <Text style={styles.retryBtnText}>Retry</Text>
                  </TouchableOpacity>
                </>
              ) : (
                <>
                  <ActivityIndicator size="large" color={colors.primary} />
                  <Text style={styles.loadingText}>Loading student details...</Text>
                </>
              )}
            </View>
          ) : (
            <>
              <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
                <Text style={styles.sectionTitle}>Personal &amp; Contact</Text>
                <VPInputField
                  label="Student Name"
                  required
                  value={form.StudentName}
                  onChangeText={(t) => setField('StudentName', t)}
                />
                <VPDatePickerField
                  label="Date of Birth"
                  value={form.DOB}
                  onChange={(d) =>
                    setField('DOB', d instanceof Date ? d.toISOString().slice(0, 10) : String(d))
                  }
                />
                <ModalSelectField
                  label="Gender"
                  value={form.GenderID}
                  options={options.genders}
                  onChange={(v) => setField('GenderID', Number(v))}
                />
                <VPInputField
                  label="Contact Number"
                  keyboardType="phone-pad"
                  maxLength={10}
                  value={form.ContactNumber}
                  onChangeText={(t) => setField('ContactNumber', t)}
                />
                <VPInputField
                  label="Alternate Number"
                  keyboardType="phone-pad"
                  maxLength={10}
                  value={form.AlternateNumber}
                  onChangeText={(t) => setField('AlternateNumber', t)}
                />
                <VPInputField
                  label="Email"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  value={form.Email}
                  onChangeText={(t) => setField('Email', t)}
                />
                <ModalSelectField
                  label="Caste Category"
                  value={form.CasteCategoryID}
                  options={options.castes}
                  onChange={(v) => setField('CasteCategoryID', Number(v))}
                />

                <Text style={styles.sectionTitle}>Address &amp; Map</Text>
                <VPInputField
                  label="Residential Address"
                  multiline
                  value={form.ResidentialAddress}
                  onChangeText={(t) => setField('ResidentialAddress', t)}
                />
                <ModalSelectField
                  label="Area Type"
                  value={form.AreaTypeID}
                  options={options.areas}
                  onChange={(v) => setField('AreaTypeID', Number(v))}
                />
                <ModalSelectField
                  label="District"
                  value={form.DistrictID}
                  options={options.districts}
                  onChange={(v) => setField('DistrictID', Number(v))}
                />
                <VPInputField
                  label="Other District"
                  value={form.OtherDistrict}
                  onChangeText={(t) => setField('OtherDistrict', t)}
                />
                <VPInputField
                  label="Google Map Link"
                  autoCapitalize="none"
                  value={form.GoogleMapLink}
                  onChangeText={(t) => setField('GoogleMapLink', t)}
                />

                <Text style={styles.sectionTitle}>Family &amp; Housing</Text>
                <VPInputField
                  label="Father Name"
                  value={form.FatherName}
                  onChangeText={(t) => setField('FatherName', t)}
                />
                <ModalSelectField
                  label="Father Occupation"
                  value={form.FatherOccupationID}
                  options={options.fatherOccupations}
                  onChange={(v) => setField('FatherOccupationID', Number(v))}
                />
                <VPInputField
                  label="Mother Name"
                  value={form.MotherName}
                  onChangeText={(t) => setField('MotherName', t)}
                />
                <ModalSelectField
                  label="Mother Occupation"
                  value={form.MotherOccupationID}
                  options={options.motherOccupations}
                  onChange={(v) => setField('MotherOccupationID', Number(v))}
                />
                <VPInputField
                  label="Family Members"
                  keyboardType="number-pad"
                  value={form.FamilyMembers}
                  onChangeText={(t) => setField('FamilyMembers', t)}
                />
                <VPInputField
                  label="Family Income"
                  keyboardType="decimal-pad"
                  value={form.FamilyIncome}
                  onChangeText={(t) => setField('FamilyIncome', t)}
                />
                <ModalSelectField
                  label="House Type"
                  value={form.HouseTypeID}
                  options={options.houseTypes}
                  onChange={(v) => setField('HouseTypeID', Number(v))}
                />
                <VPInputField
                  label="Monthly Rent"
                  keyboardType="decimal-pad"
                  value={form.MonthlyRent}
                  onChangeText={(t) => setField('MonthlyRent', t)}
                />

                <Text style={styles.sectionTitle}>Academic &amp; Entrance Ranks</Text>
                <VPInputField
                  label="Course Applying"
                  value={form.CourseApplying}
                  onChangeText={(t) => setField('CourseApplying', t)}
                />
                <VPInputField
                  label="Course Stream"
                  value={form.CourseStream}
                  onChangeText={(t) => setField('CourseStream', t)}
                />
                <VPInputField
                  label="PU Percentage (%)"
                  keyboardType="decimal-pad"
                  value={form.PUPercentage}
                  onChangeText={(t) => setField('PUPercentage', t)}
                />
                <VPInputField
                  label="CET Rank"
                  keyboardType="number-pad"
                  value={form.CETRank}
                  onChangeText={(t) => setField('CETRank', t)}
                />
                <VPInputField
                  label="NEET Rank"
                  keyboardType="number-pad"
                  value={form.NEETRank}
                  onChangeText={(t) => setField('NEETRank', t)}
                />

                <Text style={styles.sectionTitle}>Documents (Optional Replacement)</Text>
                {DOC_UPLOAD_CONFIG.map((doc) => {
                  const picked = files[doc.key];
                  const existingPath = studentDto?.[doc.pathKey] as string | null | undefined;
                  const existingName = existingPath ? existingPath.split('/').pop() || existingPath : null;
                  return (
                    <View key={doc.key} style={styles.docUploadRow}>
                      <View style={styles.docInfoCol}>
                        <Text style={styles.docLabel}>{doc.label}</Text>
                        <Text style={styles.docFileName} numberOfLines={1}>
                          {picked
                            ? `New: ${picked.name}`
                            : existingName
                              ? `Current: ${existingName}`
                              : 'Not uploaded'}
                        </Text>
                      </View>
                      <TouchableOpacity
                        style={styles.uploadBtn}
                        onPress={() => handlePickFile(doc.key, doc.mimeTypes)}
                        disabled={updateMutation.isPending}
                        activeOpacity={0.75}
                      >
                        <Ionicons name="cloud-upload-outline" size={14} color={colors.primary} />
                        <Text style={styles.uploadBtnText}>
                          {picked ? 'Change' : existingName ? 'Replace' : 'Upload'}
                        </Text>
                      </TouchableOpacity>
                    </View>
                  );
                })}
              </ScrollView>

              <SafeAreaView edges={['bottom']} style={styles.footer}>
                <TouchableOpacity
                  style={styles.cancelBtn}
                  onPress={onClose}
                  disabled={updateMutation.isPending}
                >
                  <Text style={styles.cancelBtnText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.saveBtn}
                  onPress={handleSave}
                  disabled={updateMutation.isPending}
                >
                  {updateMutation.isPending ? (
                    <ActivityIndicator size="small" color={colors.card} />
                  ) : (
                    <Text style={styles.saveBtnText}>Save Changes</Text>
                  )}
                </TouchableOpacity>
              </SafeAreaView>
            </>
          )}
        </View>
      </View>
      </SafeAreaProvider>
    </Modal>
  );
}

const styles = StyleSheet.create(
  withInterFontStyles({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  sheet: {
    height: '92%',
    backgroundColor: colors.card,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + spacing.xs,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.background,
  },
  headerTitleCol: {
    flex: 1,
    marginRight: spacing.sm,
  },
  title: {
    fontSize: platform.normalize.fontSize.h3,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  subtitle: {
    fontSize: platform.normalize.fontSize.small,
    color: colors.textSecondary,
    marginTop: 1,
  },
  closeBtn: {
    minWidth: 36,
    minHeight: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerBox: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
    gap: spacing.sm,
  },
  loadingText: {
    fontSize: platform.normalize.fontSize.body,
    color: colors.textSecondary,
  },
  errorText: {
    fontSize: platform.normalize.fontSize.body,
    color: colors.error,
    textAlign: 'center',
  },
  retryBtn: {
    height: platform.button.sm.height,
    paddingHorizontal: platform.button.sm.paddingHorizontal,
    borderRadius: platform.button.sm.borderRadius,
    backgroundColor: colors.primary,
    justifyContent: 'center',
  },
  retryBtnText: {
    color: colors.card,
    fontWeight: '600',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.md,
    gap: spacing.sm,
    paddingBottom: spacing.xl,
  },
  sectionTitle: {
    fontSize: platform.normalize.fontSize.caption,
    fontWeight: '700',
    color: colors.brandNavy,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginTop: spacing.sm,
    marginBottom: 2,
  },
  docUploadRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    padding: spacing.sm + 2,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
  },
  docInfoCol: {
    flex: 1,
    minWidth: 0,
  },
  docLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  docFileName: {
    fontSize: 11,
    color: colors.textSecondary,
    marginTop: 2,
  },
  uploadBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    height: 32,
    paddingHorizontal: 10,
    borderRadius: 8,
    backgroundColor: '#EEF2FF',
    borderWidth: 1,
    borderColor: 'rgba(79, 93, 255, 0.3)',
  },
  uploadBtnText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.primary,
  },
  footer: {
    flexDirection: 'row',
    gap: spacing.sm,
    padding: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.card,
  },
  cancelBtn: {
    flex: 1,
    height: platform.button.md.height,
    borderRadius: platform.button.md.borderRadius,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelBtnText: {
    fontSize: platform.button.md.fontSize,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  saveBtn: {
    flex: 1,
    height: platform.button.md.height,
    borderRadius: platform.button.md.borderRadius,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveBtnText: {
    fontSize: platform.button.md.fontSize,
    fontWeight: '600',
    color: colors.card,
  },
}));
