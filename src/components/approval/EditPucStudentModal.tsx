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

import { pucVpEditApi } from '@/api/pucVpEditApi';
import ModalSelectField from '@/components/common/ModalSelectField';
import VPDatePickerField from '@/components/common/VPDatePickerField';
import VPInputField from '@/components/common/VPInputField';
import { colors } from '@/theme/colors';
import { withInterFontStyles } from '@/theme/interFont';
import { platform } from '@/theme/platform';
import { spacing } from '@/theme/spacing';
import { DocumentFile } from '@/types/documents';
import {
  PucVpDropdownOption,
  PucVpFileField,
  PucVpStudentDto,
  PucVpUpdateFields,
} from '@/types/editStudents';
import { pickDocument } from '@/utils/filePicker';

interface EditPucStudentModalProps {
  visible: boolean;
  studentId: number | null;
  onClose: () => void;
  onSaved: (message: string) => void;
}

interface FormState {
  StudentName: string;
  DateOfBirth: string;
  GenderID?: number;
  ContactNumber: string;
  AlternateNumber: string;
  Email: string;
  Address: string;
  AreaTypeID?: number;
  DistrictID?: number;
  Taluka: string;
  PinCode: string;
  FatherName: string;
  MotherName: string;
  FatherOccupationID?: number;
  MotherOccupationID?: number;
  FamilyIncome: string;
  FamilyMembers: string;
  CasteCategoryID?: number;
  HouseTypeID?: number;
  MonthlyRent: string;
  ReferenceSourceID?: number;
  ReferenceSourceOther: string;
  CourseID?: number;
  CollegeName: string;
  CollegeTypeID?: number;
  ExpectedFees: string;
  SecuredPercentage: string;
  TotalMarks: string;
  HouseVisitLink: string;
}

const DOC_UPLOAD_CONFIG: {
  key: PucVpFileField;
  pathKey: keyof PucVpStudentDto;
  label: string;
  mimeTypes: string[];
}[] = [
  {
    key: 'StudentPhoto',
    pathKey: 'StudentPhotoPath',
    label: 'Student Recent Photo',
    mimeTypes: ['image/*'],
  },
  {
    key: 'SSLCMarksCard',
    pathKey: 'SSLCMarksCardPath',
    label: 'SSLC Marks Card',
    mimeTypes: ['application/pdf', 'image/*'],
  },
  {
    key: 'ElectricityBill',
    pathKey: 'ElectricityBillPath',
    label: 'Electricity Bill',
    mimeTypes: ['application/pdf', 'image/*'],
  },
  {
    key: 'RationCards',
    pathKey: 'RationCardPath',
    label: 'Ration Card',
    mimeTypes: ['application/pdf', 'image/*'],
  },
  {
    key: 'IncomeCertificate',
    pathKey: 'IncomeCertificatePath',
    label: 'Income Certificate',
    mimeTypes: ['application/pdf', 'image/*'],
  },
  {
    key: 'FamilyPhoto',
    pathKey: 'FamilyPhotoPath',
    label: 'Family Photo',
    mimeTypes: ['image/*'],
  },
  {
    key: 'HouseVideo',
    pathKey: 'HouseVideoPath',
    label: 'House Video',
    mimeTypes: ['video/*'],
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

function dtoToFormState(dto: PucVpStudentDto): FormState {
  return {
    StudentName: dto.StudentName ?? '',
    DateOfBirth: toInputDate(dto.DateOfBirth),
    GenderID: dto.GenderID ?? undefined,
    ContactNumber: dto.ContactNumber ?? '',
    AlternateNumber: dto.AlternateNumber ?? '',
    Email: dto.Email ?? '',
    Address: dto.Address ?? '',
    AreaTypeID: dto.AreaTypeID ?? undefined,
    DistrictID: dto.DistrictID ?? undefined,
    Taluka: dto.Taluka ?? '',
    PinCode: dto.PinCode ?? '',
    FatherName: dto.FatherName ?? '',
    MotherName: dto.MotherName ?? '',
    FatherOccupationID: dto.FatherOccupationID ?? undefined,
    MotherOccupationID: dto.MotherOccupationID ?? undefined,
    FamilyIncome: toStringVal(dto.FamilyIncome),
    FamilyMembers: toStringVal(dto.FamilyMembers),
    CasteCategoryID: dto.CasteCategoryID ?? undefined,
    HouseTypeID: dto.HouseTypeID ?? undefined,
    MonthlyRent: toStringVal(dto.MonthlyRent),
    ReferenceSourceID: dto.ReferenceSourceID ?? undefined,
    ReferenceSourceOther: dto.ReferenceSourceOther ?? '',
    CourseID: dto.CourseID ?? undefined,
    CollegeName: dto.CollegeName ?? '',
    CollegeTypeID: dto.CollegeTypeID ?? undefined,
    ExpectedFees: toStringVal(dto.ExpectedFees),
    SecuredPercentage: toStringVal(dto.SecuredPercentage),
    TotalMarks: toStringVal(dto.TotalMarks),
    HouseVisitLink: dto.HouseVisitLink ?? '',
  };
}

function toSelectOptions(list: PucVpDropdownOption[]) {
  return list.map((item) => ({ label: item.name, value: item.id }));
}

/**
 * Full edit modal for PUC students backed by /api/edit-vp-student/puc/*.
 */
export default function EditPucStudentModal({
  visible,
  studentId,
  onClose,
  onSaved,
}: EditPucStudentModalProps) {
  const [form, setForm] = useState<FormState | null>(null);
  const [initialForm, setInitialForm] = useState<FormState | null>(null);
  const [files, setFiles] = useState<Partial<Record<PucVpFileField, DocumentFile>>>({});

  const detailQuery = useQuery({
    queryKey: pucVpEditApi.queryKeys.detail(studentId ?? 0),
    queryFn: () => pucVpEditApi.get(studentId!),
    enabled: visible && !!studentId,
  });

  const dropdownsQuery = useQuery({
    queryKey: pucVpEditApi.queryKeys.dropdowns(),
    queryFn: () => pucVpEditApi.dropdowns(),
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
    mutationFn: (payload: { fields: PucVpUpdateFields; files?: Partial<Record<PucVpFileField, DocumentFile>> }) =>
      pucVpEditApi.update(studentId!, payload),
    onSuccess: (res) => {
      onSaved(res.message || 'Student updated successfully');
    },
    onError: (err: any) => {
      Alert.alert('Update Failed', err?.message || 'Unable to update student details');
    },
  });

  const dd = dropdownsQuery.data;
  const options = useMemo(
    () => ({
      genders: toSelectOptions(dd?.genders ?? []),
      areaTypes: toSelectOptions(dd?.areaTypes ?? []),
      districts: toSelectOptions(dd?.districts ?? []),
      fatherOccupations: toSelectOptions(dd?.fatherOccupations ?? []),
      motherOccupations: toSelectOptions(dd?.motherOccupations ?? []),
      casteCategories: toSelectOptions(dd?.casteCategories ?? []),
      houseTypes: toSelectOptions(dd?.houseTypes ?? []),
      referenceSources: toSelectOptions(dd?.referenceSources ?? []),
      courses: toSelectOptions(dd?.courses ?? []),
      collegeTypes: toSelectOptions(dd?.collegeTypes ?? []),
    }),
    [dd]
  );

  const setField = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((prev) => (prev ? { ...prev, [key]: value } : prev));
  };

  const handlePickFile = async (key: PucVpFileField, mimeTypes: string[]) => {
    const picked = await pickDocument(mimeTypes);
    if (!picked) return;
    setFiles((prev) => ({ ...prev, [key]: picked }));
  };

  const handleSave = () => {
    if (!form || !initialForm || !studentId) return;

    if (!form.StudentName.trim()) {
      Alert.alert('Validation Error', 'Student Name is required.');
      return;
    }

    const numericFields = new Set<keyof FormState>([
      'FamilyIncome',
      'FamilyMembers',
      'ExpectedFees',
      'SecuredPercentage',
      'TotalMarks',
    ]);

    const changedFields: PucVpUpdateFields = {};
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
              <Text style={styles.title}>Edit PUC Student</Text>
              <Text style={styles.subtitle} numberOfLines={1}>
                {detailQuery.data?.StudentName || (studentId ? `Student #${studentId}` : '')}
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
                {/* 1. Personal & Contact */}
                <Text style={styles.sectionTitle}>Personal &amp; Contact</Text>
                <VPInputField
                  label="Student Name"
                  required
                  value={form.StudentName}
                  onChangeText={(t) => setField('StudentName', t)}
                />
                <VPDatePickerField
                  label="Date of Birth"
                  value={form.DateOfBirth}
                  onChange={(d) =>
                    setField('DateOfBirth', d instanceof Date ? d.toISOString().slice(0, 10) : String(d))
                  }
                />
                <ModalSelectField
                  label="Gender"
                  value={form.GenderID}
                  options={options.genders}
                  onChange={(v) => setField('GenderID', Number(v))}
                />
                <VPInputField
                  label="WhatsApp / Contact Number"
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
                  options={options.casteCategories}
                  onChange={(v) => setField('CasteCategoryID', Number(v))}
                />
                <ModalSelectField
                  label="Reference Source"
                  value={form.ReferenceSourceID}
                  options={options.referenceSources}
                  onChange={(v) => setField('ReferenceSourceID', Number(v))}
                />
                <VPInputField
                  label="Other Reference Source"
                  value={form.ReferenceSourceOther}
                  onChangeText={(t) => setField('ReferenceSourceOther', t)}
                />

                {/* 2. Address */}
                <Text style={styles.sectionTitle}>Address</Text>
                <VPInputField
                  label="Address"
                  multiline
                  value={form.Address}
                  onChangeText={(t) => setField('Address', t)}
                />
                <ModalSelectField
                  label="Area Type"
                  value={form.AreaTypeID}
                  options={options.areaTypes}
                  onChange={(v) => setField('AreaTypeID', Number(v))}
                />
                <ModalSelectField
                  label="District"
                  value={form.DistrictID}
                  options={options.districts}
                  onChange={(v) => setField('DistrictID', Number(v))}
                />
                <VPInputField
                  label="Taluka"
                  value={form.Taluka}
                  onChangeText={(t) => setField('Taluka', t)}
                />
                <VPInputField
                  label="Pin Code"
                  keyboardType="number-pad"
                  maxLength={6}
                  value={form.PinCode}
                  onChangeText={(t) => setField('PinCode', t)}
                />

                {/* 3. Family & Housing */}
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

                {/* 4. Academic & Links */}
                <Text style={styles.sectionTitle}>Academic &amp; House Visit</Text>
                <ModalSelectField
                  label="Course"
                  value={form.CourseID}
                  options={options.courses}
                  onChange={(v) => setField('CourseID', Number(v))}
                />
                <VPInputField
                  label="College Name"
                  value={form.CollegeName}
                  onChangeText={(t) => setField('CollegeName', t)}
                />
                <ModalSelectField
                  label="College Type"
                  value={form.CollegeTypeID}
                  options={options.collegeTypes}
                  onChange={(v) => setField('CollegeTypeID', Number(v))}
                />
                <VPInputField
                  label="Expected Fees"
                  keyboardType="decimal-pad"
                  value={form.ExpectedFees}
                  onChangeText={(t) => setField('ExpectedFees', t)}
                />
                <VPInputField
                  label="Secured Percentage (%)"
                  keyboardType="decimal-pad"
                  value={form.SecuredPercentage}
                  onChangeText={(t) => setField('SecuredPercentage', t)}
                />
                <VPInputField
                  label="Total Marks"
                  keyboardType="number-pad"
                  value={form.TotalMarks}
                  onChangeText={(t) => setField('TotalMarks', t)}
                />
                <VPInputField
                  label="House Visit Link"
                  autoCapitalize="none"
                  value={form.HouseVisitLink}
                  onChangeText={(t) => setField('HouseVisitLink', t)}
                />

                {/* 5. Document Replacements */}
                <Text style={styles.sectionTitle}>Documents (Optional Replacement)</Text>
                {DOC_UPLOAD_CONFIG.map((doc) => {
                  const picked = files[doc.key];
                  const existingPath = detailQuery.data?.[doc.pathKey] as string | null | undefined;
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
