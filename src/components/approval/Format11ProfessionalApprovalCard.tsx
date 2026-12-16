import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { Linking, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { RawProfessionalFormat11ApprovalStudent } from '@/api/approval/professionalFormat11ApprovalApi';
import AccordionToggleRow from '@/components/approval/AccordionToggleRow';
import {
  formatCurrency,
  formatDisplayDate,
  formatStudentTitleCase,
  getApprovalStatusBadge,
} from '@/components/approval/approvalCardUtils';
import DocumentsActionButton from '@/components/approval/DocumentsActionButton';
import { buildFormat11ProfessionalDocuments } from '@/components/approval/StudentDocumentsModal';
import { colors } from '@/theme/colors';
import { withInterFontStyles } from '@/theme/interFont';
import { platform } from '@/theme/platform';
import { spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';
import { radius } from '@/theme/radius';

interface Format11ProfessionalApprovalCardProps {
  student: RawProfessionalFormat11ApprovalStudent;
  canApprove: boolean;
  isMutating?: boolean;
  onViewDocuments: (student: RawProfessionalFormat11ApprovalStudent) => void;
  onApprove: (student: RawProfessionalFormat11ApprovalStudent) => void;
  onReject: (student: RawProfessionalFormat11ApprovalStudent) => void;
  onEdit?: (student: RawProfessionalFormat11ApprovalStudent) => void;
  onDelete?: (student: RawProfessionalFormat11ApprovalStudent) => void;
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
 * Mobile card for Format 1.1 Professional Student Approval Grid:
 * Header -> Main Summary -> Details Accordion -> Actions (Documents, Approve/Reject, Edit/Delete).
 */
export default function Format11ProfessionalApprovalCard({
  student,
  canApprove,
  isMutating = false,
  onViewDocuments,
  onApprove,
  onReject,
  onEdit,
  onDelete,
}: Format11ProfessionalApprovalCardProps) {
  const [expanded, setExpanded] = useState(false);

  const status = getApprovalStatusBadge(student.ApproveStatus);
  const docs = buildFormat11ProfessionalDocuments(student);
  const uploadedDocCount = docs.filter((d) => Boolean(d.path)).length;

  const dobText = formatDisplayDate(student.DateOfBirth);
  const genderText = student.GenderName || student.Gender || '—';
  const districtLabel = student.OtherDistrict || student.District || '—';
  const taluka = student.Taluka || student.Taluk;
  const areaType = student.AreaTypeName || student.AreaType;
  const locationText = [taluka, districtLabel !== '—' ? districtLabel : null, areaType]
    .filter(Boolean)
    .join(' · ');

  const pct = student.SecuredPercentage ?? student.PUPercentage;
  const income = student.FamilyIncome ?? student.AnnualIncome;
  const fees = student.ExpectedFees ?? student.CollegeFees;
  const courseType = student.CourseTypeName || student.CourseType;
  const collegeType = student.CollegeTypeName || student.CollegeType;
  const caste = student.castCategoryName || student.CasteCategory;

  const handleCall = () => {
    const phone = student.ContactNumber?.trim();
    if (!phone) return;
    Linking.openURL(`tel:${phone}`).catch((err) => {
      console.warn('[Format11ProfessionalApprovalCard] Failed to open dialer:', err);
    });
  };

  return (
    <View style={[styles.card, expanded && styles.cardExpanded]}>
      {/* 1. Card Header */}
      <View style={styles.cardHeader}>
        <View style={styles.identityCol}>
          <Text style={styles.studentName} numberOfLines={2}>
            {formatStudentTitleCase(student.StudentName)}
          </Text>
          <Text style={styles.metaText} numberOfLines={1}>
            {genderText} · DOB {dobText}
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

          {onEdit && (
            <TouchableOpacity
              style={styles.editIconBtn}
              onPress={() => onEdit(student)}
              disabled={isMutating}
              hitSlop={{ top: 6, bottom: 6, left: 4, right: 4 }}
              accessibilityRole="button"
              accessibilityLabel={`Edit ${student.StudentName}`}
            >
              <Ionicons name="create-outline" size={16} color="#B45309" />
            </TouchableOpacity>
          )}
          {onDelete && (
            <TouchableOpacity
              style={styles.deleteIconBtn}
              onPress={() => onDelete(student)}
              disabled={isMutating}
              hitSlop={{ top: 6, bottom: 6, left: 4, right: 4 }}
              accessibilityRole="button"
              accessibilityLabel={`Delete ${student.StudentName}`}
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
            <Text style={styles.kpiLabel}>PU % &amp; RANK</Text>
            <Text style={styles.kpiValuePrimary}>
              {pct !== null && pct !== undefined ? `${pct}%` : '—'}
              {student.CET_NEET_Rank ? (
                <Text style={styles.kpiSub}> · Rank: {student.CET_NEET_Rank}</Text>
              ) : null}
            </Text>
          </View>

          <View style={styles.kpiBox}>
            <Text style={styles.kpiLabel}>FAMILY INCOME</Text>
            <Text style={styles.kpiValue}>
              {formatCurrency(income)}
              {student.FamilyMembers !== null && student.FamilyMembers !== undefined ? (
                <Text style={styles.kpiSub}> · {student.FamilyMembers} mem</Text>
              ) : null}
            </Text>
          </View>
        </View>

        <View style={styles.summaryRows}>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Course Type</Text>
            <Text style={styles.summaryValue} numberOfLines={2}>
              {courseType || '—'}
            </Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>College &amp; Fees</Text>
            <Text style={styles.summaryValue} numberOfLines={2}>
              {[
                student.CollegeName,
                collegeType,
                fees !== null && fees !== undefined ? formatCurrency(fees) : null,
              ]
                .filter(Boolean)
                .join(' · ') || '—'}
            </Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Location</Text>
            <Text style={styles.summaryValue} numberOfLines={2}>
              {locationText || '—'}
            </Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Contact</Text>
            {student.ContactNumber ? (
              <TouchableOpacity onPress={handleCall} activeOpacity={0.7}>
                <Text style={styles.phoneLink}>{student.ContactNumber}</Text>
              </TouchableOpacity>
            ) : (
              <Text style={styles.summaryValue}>—</Text>
            )}
          </View>
        </View>

        {student.Remark ? (
          <View style={styles.remarkBanner}>
            <Text style={styles.remarkBannerLabel}>Remark:</Text>
            <Text style={styles.remarkBannerText}>{student.Remark}</Text>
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
              <DetailPair label="Email" value={student.Email} />
              <DetailPair label="Alt Phone" value={student.AlternateNumber} />
              <DetailPair label="Caste" value={caste} />
            </View>

            <View style={[styles.detailGroup, styles.detailGroupDivider]}>
              <Text style={styles.detailGroupTitle}>ADDRESS</Text>
              <DetailPair label="Address" value={student.Address} />
              <DetailPair
                label="Location"
                value={[taluka, districtLabel !== '—' ? districtLabel : null, areaType]
                  .filter(Boolean)
                  .join(', ') || null}
              />
            </View>

            <View style={[styles.detailGroup, styles.detailGroupDivider]}>
              <Text style={styles.detailGroupTitle}>FAMILY &amp; COLLEGE</Text>
              <DetailPair label="Father Occupation" value={student.FatherOccupation} />
              <DetailPair label="Mother Occupation" value={student.MotherOccupation} />
              <DetailPair
                label="Parents Bank Balance"
                value={
                  student.ParentBankBalance !== null &&
                  student.ParentBankBalance !== undefined &&
                  String(student.ParentBankBalance).trim() !== ''
                    ? formatCurrency(student.ParentBankBalance)
                    : null
                }
              />
              <DetailPair label="College Contact" value={student.CollegeContactNumber} />
            </View>
          </View>
        )}
      </View>

      {/* 4. Actions Bar */}
      <View style={styles.actionsBar}>
        <DocumentsActionButton
          uploadedCount={uploadedDocCount}
          totalCount={docs.length}
          onPress={() => onViewDocuments(student)}
        />

        {canApprove && !status.isApproved && (
          <TouchableOpacity
            style={[styles.decisionBtn, styles.approveBtn]}
            onPress={() => onApprove(student)}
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
            onPress={() => onReject(student)}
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
