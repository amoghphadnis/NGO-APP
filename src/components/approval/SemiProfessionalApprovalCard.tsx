import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { Linking, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import {
  formatCurrency,
  formatDisplayDate,
  formatStudentTitleCase,
  getApprovalStatusBadge,
} from '@/components/approval/approvalCardUtils';
import AccordionToggleRow from '@/components/approval/AccordionToggleRow';
import DocumentsActionButton from '@/components/approval/DocumentsActionButton';
import {
  buildSemiProfessionalDocuments,
  buildSemiProfessionalImportedDocuments,
  StudentDocumentItem,
} from '@/components/approval/StudentDocumentsModal';
import { colors } from '@/theme/colors';
import { withInterFontStyles } from '@/theme/interFont';
import { platform } from '@/theme/platform';
import { spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';
import { radius } from '@/theme/radius';
import {
  RawSemiProfessionalApprovalStudent,
  RawSemiProfessionalImportedStudent,
} from '@/types/approval';

export type SemiProfessionalCardRecord =
  | { mode: 'normal'; student: RawSemiProfessionalApprovalStudent }
  | { mode: 'imported'; student: RawSemiProfessionalImportedStudent };

interface SemiProfessionalApprovalCardProps {
  record: SemiProfessionalCardRecord;
  canApprove: boolean;
  isMutating?: boolean;
  onViewDocuments: (studentName: string, docs: StudentDocumentItem[]) => void;
  onApprove: (record: SemiProfessionalCardRecord) => void;
  onReject: (record: SemiProfessionalCardRecord) => void;
  onEdit?: (student: RawSemiProfessionalApprovalStudent) => void;
  onDelete?: (student: RawSemiProfessionalApprovalStudent) => void;
}

interface NormalizedSemiProfView {
  name: string;
  dob: string | null | undefined;
  gender: string | null | undefined;
  district: string | null | undefined;
  areaType: string | null | undefined;
  course: string | null | undefined;
  stream: string | null | undefined;
  puPct: number | string | null | undefined;
  cetRank: string | null | undefined;
  ptRank: string | null | undefined;
  familyIncome: number | string | null | undefined;
  familyMembers: number | string | null | undefined;
  contact: string | null | undefined;
  altPhone: string | null | undefined;
  email: string | null | undefined;
  caste: string | null | undefined;
  address: string | null | undefined;
  fatherName: string | null | undefined;
  fatherOcc: string | null | undefined;
  motherName: string | null | undefined;
  motherOcc: string | null | undefined;
  houseType: string | null | undefined;
  monthlyRent: number | string | null | undefined;
  createdDate: string | null | undefined;
  importedDate: string | null | undefined;
  timestamp: string | null | undefined;
  approveStatus: string | null | undefined;
  remark: string | null | undefined;
  docs: StudentDocumentItem[];
}

function normalizeSemiProfRecord(record: SemiProfessionalCardRecord): NormalizedSemiProfView {
  if (record.mode === 'normal') {
    const s = record.student;
    return {
      name: s.StudentName || 'Unknown',
      dob: s.DOB,
      gender: s.GenderName,
      district: s.OtherDistrict || s.DistrictName,
      areaType: s.AreaTypeName,
      course: s.CourseApplying,
      stream: s.CourseStream,
      puPct: s.PUPercentage,
      cetRank: s.CETRank,
      ptRank: s.PTRank,
      familyIncome: s.FamilyIncome,
      familyMembers: s.FamilyMembers,
      contact: s.ContactNumber,
      altPhone: s.AlternateNumber,
      email: s.Email,
      caste: s.CategoryName,
      address: s.ResidentialAddress,
      fatherName: s.FatherName,
      fatherOcc: s.FatherOccupation,
      motherName: s.MotherName,
      motherOcc: s.MotherOccupation,
      houseType: s.HouseTypeName,
      monthlyRent: s.MonthlyRent,
      createdDate: s.CreatedDate,
      importedDate: null,
      timestamp: null,
      approveStatus: s.ApproveStatus,
      remark: s.Remark,
      docs: buildSemiProfessionalDocuments(s),
    };
  }

  const s = record.student;
  return {
    name: s.StudentName || 'Unknown',
    dob: s.DateOfBirth,
    gender: s.Gender,
    district: s.District,
    areaType: s.Place,
    course: s.CourseApplying,
    stream: s.CourseStream,
    puPct: s.SecuredPercentage12th,
    cetRank: s.CETRank,
    ptRank: s.PracticalTestRank,
    familyIncome: s.FamilyIncomeMonthly,
    familyMembers: s.TotalFamilyMembers,
    contact: s.ContactNumber,
    altPhone: s.AlternateNumber,
    email: s.EmailAddress,
    caste: s.CasteCategory,
    address: s.ResidentialAddress,
    fatherName: s.FatherName,
    fatherOcc: s.FatherOccupation,
    motherName: s.MotherName,
    motherOcc: s.MotherOccupation,
    houseType: s.HouseType,
    monthlyRent: s.MonthlyRent,
    createdDate: null,
    importedDate: s.ImportedDate,
    timestamp: s.Timestamp,
    approveStatus: s.Approve,
    remark: s.Remarks,
    docs: buildSemiProfessionalImportedDocuments(s),
  };
}

function DetailPair({ label, value }: { label: string; value?: string | null }) {
  return (
    <View style={styles.detailPair}>
      <Text style={styles.detailLabel}>{label}: </Text>
      <Text style={styles.detailValue}>{value?.trim() || '—'}</Text>
    </View>
  );
}

/**
 * Mobile card for Semi Professional Student Approval Grid (Normal & Imported):
 * Header -> Main Summary -> Details Accordion -> Actions (Documents, Approve/Reject, Edit/Delete).
 */
export default function SemiProfessionalApprovalCard({
  record,
  canApprove,
  isMutating = false,
  onViewDocuments,
  onApprove,
  onReject,
  onEdit,
  onDelete,
}: SemiProfessionalApprovalCardProps) {
  const [expanded, setExpanded] = useState(false);

  const view = normalizeSemiProfRecord(record);
  const status = getApprovalStatusBadge(view.approveStatus);
  const uploadedDocCount = view.docs.filter((d) => Boolean(d.path)).length;

  const dobText = formatDisplayDate(view.dob);
  const genderText = view.gender || '—';
  const districtLabel = view.district || '—';
  const locationText = view.areaType ? `${districtLabel} (${view.areaType})` : districtLabel;
  const courseText = [view.course, view.stream].filter(Boolean).join(' · ') || '—';

  const ranksSummary = [
    view.cetRank ? `CET: ${view.cetRank}` : null,
    view.ptRank ? `PT: ${view.ptRank}` : null,
  ]
    .filter(Boolean)
    .join(' · ');

  const pctDisplay =
    view.puPct !== null && view.puPct !== undefined && String(view.puPct).trim() !== ''
      ? String(view.puPct).includes('%')
        ? String(view.puPct)
        : `${view.puPct}%`
      : '—';

  const handleCall = () => {
    const phone = view.contact?.trim();
    if (!phone) return;
    Linking.openURL(`tel:${phone}`).catch((err) => {
      console.warn('[SemiProfessionalApprovalCard] Failed to open dialer:', err);
    });
  };

  return (
    <View style={[styles.card, expanded && styles.cardExpanded]}>
      {/* 1. Card Header */}
      <View style={styles.cardHeader}>
        <View style={styles.identityCol}>
          <Text style={styles.studentName} numberOfLines={2}>
            {formatStudentTitleCase(view.name)}
          </Text>
          <Text style={styles.metaText} numberOfLines={1}>
            {record.mode === 'imported'
              ? `Imported · ${genderText} · DOB ${dobText}`
              : `${genderText} · DOB ${dobText}`}
          </Text>
        </View>

        <View style={styles.headerRight}>
          <View
            style={[
              styles.statusPill,
              { backgroundColor: status.bg, borderColor: status.border },
            ]}
          >
            <Text style={[styles.statusPillText, { color: status.fg }]}>{status.label}</Text>
          </View>

          {record.mode === 'normal' && onEdit && (
            <TouchableOpacity
              style={styles.editIconBtn}
              onPress={() => onEdit(record.student)}
              disabled={isMutating}
              hitSlop={{ top: 6, bottom: 6, left: 4, right: 4 }}
              accessibilityRole="button"
              accessibilityLabel={`Edit ${view.name}`}
            >
              <Ionicons name="create-outline" size={16} color="#B45309" />
            </TouchableOpacity>
          )}
          {record.mode === 'normal' && onDelete && (
            <TouchableOpacity
              style={styles.deleteIconBtn}
              onPress={() => onDelete(record.student)}
              disabled={isMutating}
              hitSlop={{ top: 6, bottom: 6, left: 4, right: 4 }}
              accessibilityRole="button"
              accessibilityLabel={`Delete ${view.name}`}
            >
              <Ionicons name="trash-outline" size={16} color="#374151" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* 2. Main Content */}
      <View style={styles.mainContent}>
        <View style={styles.kpiRow}>
          <View style={styles.kpiBox}>
            <Text style={styles.kpiLabel}>PU % &amp; RANKS</Text>
            <Text style={styles.kpiValuePrimary}>
              {pctDisplay}
              {ranksSummary ? <Text style={styles.kpiSub}> · {ranksSummary}</Text> : null}
            </Text>
          </View>

          <View style={styles.kpiBox}>
            <Text style={styles.kpiLabel}>FAMILY INCOME</Text>
            <Text style={styles.kpiValue}>
              {formatCurrency(view.familyIncome)}
              {view.familyMembers !== null && view.familyMembers !== undefined && String(view.familyMembers).trim() !== '' ? (
                <Text style={styles.kpiSub}> · {view.familyMembers} mem</Text>
              ) : null}
            </Text>
          </View>
        </View>

        <View style={styles.summaryRows}>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Course &amp; Stream</Text>
            <Text style={styles.summaryValue} numberOfLines={2}>
              {courseText}
            </Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Location</Text>
            <Text style={styles.summaryValue} numberOfLines={2}>
              {locationText}
            </Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Contact</Text>
            {view.contact ? (
              <TouchableOpacity onPress={handleCall} activeOpacity={0.7}>
                <Text style={styles.phoneLink}>{view.contact}</Text>
              </TouchableOpacity>
            ) : (
              <Text style={styles.summaryValue}>—</Text>
            )}
          </View>
        </View>

        {view.remark ? (
          <View style={styles.remarkBanner}>
            <Text style={styles.remarkBannerLabel}>Remark:</Text>
            <Text style={styles.remarkBannerText}>{view.remark}</Text>
          </View>
        ) : null}
      </View>

      {/* 3. Details Accordion */}
      <View style={styles.accordionSection}>
        <AccordionToggleRow
          expanded={expanded}
          onPress={() => setExpanded((prev) => !prev)}
        />

        {expanded && (
          <View style={styles.accordionBody}>
            <View style={styles.detailGroup}>
              <Text style={styles.detailGroupTitle}>CONTACT &amp; IDENTITY</Text>
              <DetailPair label="Email" value={view.email} />
              <DetailPair label="Alt Phone" value={view.altPhone} />
              <DetailPair label="Caste" value={view.caste} />
              {view.createdDate ? (
                <DetailPair label="Applied Date" value={formatDisplayDate(view.createdDate)} />
              ) : null}
              {view.timestamp ? <DetailPair label="Timestamp" value={view.timestamp} /> : null}
              {view.importedDate ? (
                <DetailPair label="Imported Date" value={formatDisplayDate(view.importedDate)} />
              ) : null}
            </View>

            <View style={[styles.detailGroup, styles.detailGroupDivider]}>
              <Text style={styles.detailGroupTitle}>ADDRESS</Text>
              <Text style={styles.detailValue}>
                {[view.address, districtLabel, view.areaType]
                  .filter((v) => v && v !== '—')
                  .join(', ') || '—'}
              </Text>
            </View>

            <View style={[styles.detailGroup, styles.detailGroupDivider]}>
              <Text style={styles.detailGroupTitle}>FAMILY &amp; HOUSING</Text>
              <DetailPair
                label="Father"
                value={
                  [
                    view.fatherName,
                    view.fatherOcc ? `(${view.fatherOcc})` : null,
                  ]
                    .filter(Boolean)
                    .join(' ') || null
                }
              />
              <DetailPair
                label="Mother"
                value={
                  [
                    view.motherName,
                    view.motherOcc ? `(${view.motherOcc})` : null,
                  ]
                    .filter(Boolean)
                    .join(' ') || null
                }
              />
              <DetailPair label="House Type" value={view.houseType} />
              {view.monthlyRent !== undefined &&
              view.monthlyRent !== null &&
              String(view.monthlyRent).trim() !== '' ? (
                <DetailPair label="Monthly Rent" value={formatCurrency(view.monthlyRent)} />
              ) : null}
            </View>

            <View style={[styles.detailGroup, styles.detailGroupDivider]}>
              <Text style={styles.detailGroupTitle}>ENTRANCE RANKS</Text>
              <DetailPair label="CET Rank" value={view.cetRank} />
              <DetailPair label="PT Rank" value={view.ptRank} />
            </View>
          </View>
        )}
      </View>

      {/* 4. Actions Bar */}
      <View style={styles.actionsBar}>
        <DocumentsActionButton
          uploadedCount={uploadedDocCount}
          totalCount={view.docs.length}
          onPress={() => onViewDocuments(view.name, view.docs)}
        />

        {canApprove && !status.isApproved && (
          <TouchableOpacity
            style={[styles.decisionBtn, styles.approveBtn]}
            onPress={() => onApprove(record)}
            disabled={isMutating}
            activeOpacity={0.75}
          >
            <Ionicons name="checkmark-circle-outline" size={16} color={colors.card} />
            <Text style={styles.decisionBtnText}>Approve</Text>
          </TouchableOpacity>
        )}

        {canApprove && !status.isRejected && (
          <TouchableOpacity
            style={[styles.decisionBtn, styles.rejectBtn]}
            onPress={() => onReject(record)}
            disabled={isMutating}
            activeOpacity={0.75}
          >
            <Ionicons name="close-circle-outline" size={16} color={colors.card} />
            <Text style={styles.decisionBtnText}>Reject</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create(
  withInterFontStyles({
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.md,
    overflow: 'hidden',
    ...(platform.elevation.card as any),
  },
  cardExpanded: {
    backgroundColor: '#FAFBFF',
    borderColor: 'rgba(79, 93, 255, 0.45)',
    borderWidth: 1.5,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm + spacing.xs,
    paddingBottom: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  identityCol: {
    flex: 1,
    minWidth: 0,
  },
  studentName: {
    fontSize: platform.normalize.fontSize.body,
    lineHeight: platform.normalize.lineHeight.body,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  metaText: {
    fontSize: typography.micro,
    lineHeight: 15,
    color: colors.textSecondary,
    marginTop: 2,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    flexShrink: 0,
  },
  statusPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.sm,
    borderWidth: 1,
  },
  statusPillText: {
    fontSize: typography.micro,
    fontWeight: '700',
  },
  editIconBtn: {
    width: 28,
    height: 28,
    borderRadius: radius.sm,
    backgroundColor: '#FEF3C7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteIconBtn: {
    width: 28,
    height: 28,
    borderRadius: radius.sm,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  mainContent: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
    gap: spacing.sm,
  },
  kpiRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  kpiBox: {
    flex: 1,
    backgroundColor: colors.background,
    borderRadius: radius.md,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: spacing.sm,
  },
  kpiLabel: {
    fontSize: typography.micro,
    fontWeight: '700',
    color: colors.textSecondary,
    letterSpacing: 0.4,
  },
  kpiValuePrimary: {
    fontSize: platform.normalize.fontSize.caption,
    fontWeight: '700',
    color: colors.brandNavy,
    marginTop: 2,
  },
  kpiValue: {
    fontSize: platform.normalize.fontSize.caption,
    fontWeight: '700',
    color: colors.textPrimary,
    marginTop: 2,
  },
  kpiSub: {
    fontSize: typography.micro,
    fontWeight: '400',
    color: colors.textSecondary,
  },
  summaryRows: {
    gap: 5,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  summaryLabel: {
    fontSize: platform.normalize.fontSize.small,
    color: colors.textSecondary,
    flexShrink: 0,
  },
  summaryValue: {
    fontSize: platform.normalize.fontSize.small,
    fontWeight: '600',
    color: colors.textPrimary,
    textAlign: 'right',
    flex: 1,
  },
  phoneLink: {
    fontSize: platform.normalize.fontSize.small,
    fontWeight: '700',
    color: colors.primary,
    textDecorationLine: 'underline',
  },
  remarkBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 6,
    backgroundColor: '#EEF2FF',
    borderRadius: radius.md,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 6,
  },
  remarkBannerLabel: {
    fontSize: typography.small,
    fontWeight: '700',
    color: colors.brandNavy,
  },
  remarkBannerText: {
    fontSize: typography.small,
    color: colors.brandNavy,
    flex: 1,
  },
  accordionSection: {
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  accordionBody: {
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.sm + 4,
    paddingTop: spacing.xs,
    backgroundColor: '#FAFBFD',
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
    gap: spacing.sm,
  },
  detailGroup: {
    gap: 3,
  },
  detailGroupDivider: {
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  detailGroupTitle: {
    fontSize: typography.micro,
    fontWeight: '700',
    color: colors.textSecondary,
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  detailPair: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  detailLabel: {
    fontSize: typography.small,
    color: colors.textSecondary,
  },
  detailValue: {
    fontSize: typography.small,
    fontWeight: '500',
    color: colors.textPrimary,
    flexShrink: 1,
  },
  actionsBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.xs + 2,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm + 6,
    paddingBottom: spacing.sm + 2,
    backgroundColor: '#F9FAFB',
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  decisionBtn: {
    width: 86,
    flexGrow: 0,
    flexShrink: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    minHeight: platform.button.sm.minHeight,
    paddingHorizontal: 8,
    borderRadius: platform.button.sm.borderRadius,
  },
  approveBtn: {
    backgroundColor: colors.success,
  },
  rejectBtn: {
    backgroundColor: colors.error,
  },
  decisionBtnText: {
    fontSize: platform.button.sm.fontSize,
    fontWeight: platform.button.sm.fontWeight,
    color: colors.card,
  },
}));
