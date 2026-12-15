import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import AccordionToggleRow from '@/components/approval/AccordionToggleRow';
import {
  formatCurrency,
  formatDisplayDate,
  formatStudentTitleCase,
  getApprovalStatusBadge,
} from '@/components/approval/approvalCardUtils';
import DocumentsActionButton from '@/components/approval/DocumentsActionButton';
import { buildHouseVisitDocuments } from '@/components/approval/StudentDocumentsModal';
import { colors } from '@/theme/colors';
import { withInterFontStyles } from '@/theme/interFont';
import { platform } from '@/theme/platform';
import { spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';
import { radius } from '@/theme/radius';
import {
  HouseVisitApprovalItem,
  HouseVisitApprovalProgram,
  HouseVisitFamilyMemberDto,
  RawHouseVisitApprovalRow,
} from '@/types/houseVisitApproval';

interface HouseVisitApprovalCardProps {
  item: HouseVisitApprovalItem;
  program: HouseVisitApprovalProgram;
  canApprove: boolean;
  isMutating?: boolean;
  onViewDocuments: (item: HouseVisitApprovalItem) => void;
  onApprove: (item: HouseVisitApprovalItem) => void;
  onReject: (item: HouseVisitApprovalItem) => void;
  onEdit?: (item: HouseVisitApprovalItem) => void;
  onDelete?: (item: HouseVisitApprovalItem) => void;
}

interface DetailField {
  label: string;
  value: string | null;
}

interface DetailSection {
  title: string;
  fields: DetailField[];
}

function getVolunteerBadge(statusRaw: string | null | undefined) {
  const lower = (statusRaw || '').trim().toLowerCase();
  if (lower === 'selected' || lower === 'approved') {
    return { label: statusRaw!.trim(), bg: '#E8F5E9', fg: '#2E7D32', border: '#BBF7D0' };
  }
  if (lower === 'rejected') {
    return { label: 'Rejected', bg: '#FEE2E2', fg: '#B91C1C', border: '#FECACA' };
  }
  return {
    label: statusRaw?.trim() || 'Pending',
    bg: '#FEF3C7',
    fg: '#B45309',
    border: '#FDE68A',
  };
}

function strOrNull(val: string | number | null | undefined): string | null {
  if (val === null || val === undefined) return null;
  const s = String(val).trim();
  return s.length > 0 ? s : null;
}

function buildDetailSections(
  item: HouseVisitApprovalItem,
  raw?: RawHouseVisitApprovalRow
): DetailSection[] {
  if (!raw) return [];

  const placeVal = 'Place' in raw ? strOrNull(raw.Place) : null;
  const talukaVal = 'Taluka' in raw ? strOrNull(raw.Taluka) : null;
  const pinCodeVal = 'PinCode' in raw ? strOrNull(raw.PinCode) : null;
  const extraRemarks = 'Remarks' in raw ? strOrNull(raw.Remarks) : null;

  const sections: DetailSection[] = [
    {
      title: 'VISIT & LOCATION',
      fields: [
        { label: 'Course / Institution', value: strOrNull(raw.CourseInstitution) },
        { label: 'Address', value: strOrNull(raw.Address) },
        { label: 'Place', value: placeVal },
        { label: 'District', value: strOrNull(item.district) },
        { label: 'Taluka', value: talukaVal },
        { label: 'Pin Code', value: pinCodeVal },
        { label: 'Visit Date', value: formatDisplayDate(raw.VisitDate) },
        { label: 'Supervisor', value: strOrNull(raw.FieldSupervisorName) },
        { label: 'Persons Interacted', value: strOrNull(raw.PersonsInteracted) },
      ],
    },
    {
      title: 'HOUSING & UTILITIES',
      fields: [
        { label: 'House Type', value: strOrNull(raw.HouseType) },
        { label: 'Ownership', value: strOrNull(raw.Ownership) },
        { label: 'Rooms', value: strOrNull(raw.Rooms) },
        { label: 'Floor', value: strOrNull(raw.Floor) },
        { label: 'Living Condition', value: strOrNull(raw.LivingCondition) },
        { label: 'Ration Card', value: strOrNull(raw.RationCardType) },
        { label: 'Digital Access', value: strOrNull(raw.DigitalAccess) },
        { label: 'Latest Elec. Bill', value: strOrNull(raw.LatestElecBill) },
        { label: 'Units Consumed', value: strOrNull(raw.ElecUnitsCons) },
        { label: 'Internet Bill', value: strOrNull(raw.InternetBillCharges) },
        { label: 'Living Remarks', value: strOrNull(raw.RemarkGeneralLivingCondition) },
      ],
    },
    {
      title: 'INCOME & AGRICULTURE',
      fields: [
        { label: 'Total Family', value: strOrNull(raw.Totalfamily) },
        { label: 'Primary Income', value: strOrNull(raw.PrimaryIncomeSource) },
        { label: 'Nature of Income', value: strOrNull(raw.NatureofIncome) },
        { label: 'Primary Earning', value: strOrNull(raw.PrimaryEarning) },
        {
          label: 'Avg Monthly Income',
          value: raw.AverageIncome != null ? formatCurrency(raw.AverageIncome) : null,
        },
        { label: 'Income Shocks', value: strOrNull(raw.IncomeShocks) },
        { label: 'Agricultural Land', value: strOrNull(raw.AgriculturalLand) },
        { label: 'Water Source', value: strOrNull(raw.WaterSource) },
        { label: 'Crop Pattern', value: strOrNull(raw.CropPattern) },
        { label: 'Other Land Holdings', value: strOrNull(raw.OtherLandHoldings) },
      ],
    },
    {
      title: 'EDUCATION, LOANS & VULNERABILITY',
      fields: [
        { label: 'Children Studying', value: strOrNull(raw.TotalChildrenStudying) },
        { label: 'Annual Edu. Expense', value: strOrNull(raw.AnnualEducationExpense) },
        { label: 'Scholarship Support', value: strOrNull(raw.ScholarshipSupport) },
        { label: 'Govt Schemes', value: strOrNull(raw.GovernmentSchemes) },
        { label: 'Edu. Loan Amount', value: strOrNull(raw.EducationalLoanAmount) },
        { label: 'Outstanding Loans', value: strOrNull(raw.AnyOutstandingLoans) },
        { label: 'Outstanding Amount', value: strOrNull(raw.OutstandingLoanAmount) },
        { label: 'Monthly EMI', value: strOrNull(raw.MonthlyEMI) },
        { label: 'Health Vulnerability', value: strOrNull(raw.HealthVulnerability) },
        { label: 'Health Remarks', value: strOrNull(raw.HealthVulnerabilityRemarks) },
        { label: 'Assets', value: strOrNull(raw.Assets) },
        { label: 'Extracurricular', value: strOrNull(raw.Extracurricular) },
        { label: 'Consent', value: strOrNull(raw.ConsentParticipation) },
        { label: 'Student Aspiration', value: strOrNull(raw.StudentAspiration) },
        { label: 'Student Motivation', value: strOrNull(raw.StudentMotivation) },
        { label: 'Remarks', value: extraRemarks },
      ],
    },
    {
      title: 'ASSESSMENT & DECLARATION',
      fields: [
        { label: 'Vulnerability Level', value: strOrNull(raw.HouseholdVulnerabilityLevel) },
        { label: 'Recommendation', value: strOrNull(raw.Recommendation) },
        { label: 'Justification', value: strOrNull(raw.SupervisorJustification) },
        { label: 'Declaration', value: strOrNull(raw.DeclarationConfirmation) },
        { label: 'Declaration Date', value: formatDisplayDate(raw.DeclarationDate) },
        { label: 'Volunteer Status', value: strOrNull(item.volunteerApprovalStatus) },
        { label: 'Rejection Remark', value: strOrNull(item.rejectionRemark) },
      ],
    },
  ];

  return sections
    .map((sec) => ({
      ...sec,
      fields: sec.fields.filter((f) => Boolean(f.value && f.value !== '—')),
    }))
    .filter((sec) => sec.fields.length > 0);
}

function getInlineFamilyFallback(raw?: RawHouseVisitApprovalRow): HouseVisitFamilyMemberDto[] {
  if (!raw) return [];
  if (Array.isArray(raw.FamilyMembers) && raw.FamilyMembers.length > 0) {
    return raw.FamilyMembers;
  }
  if ('Name' in raw && (raw.Name || raw.Relation || raw.Occupation)) {
    return [
      {
        FamilyID: 0,
        HouseVisitID: raw.HouseVisitID,
        StudentID: raw.StudentID,
        Name: raw.Name ?? null,
        Relation: raw.Relation ?? null,
        Age: raw.Age ?? null,
        Education: raw.Education ?? null,
        Occupation: raw.Occupation ?? null,
        MonthlyIncome: raw.MonthlyIncome ?? null,
      },
    ];
  }
  return [];
}

/**
 * Mobile card for House Visit Approval matching PUC / Professional / Semi-Prof approval cards:
 * Header (with Edit/Delete) -> Main Summary KPIs & Rows -> Details Accordion -> Actions Bar.
 */
export default function HouseVisitApprovalCard({
  item,
  program,
  canApprove,
  isMutating = false,
  onViewDocuments,
  onApprove,
  onReject,
  onEdit,
  onDelete,
}: HouseVisitApprovalCardProps) {
  const [expanded, setExpanded] = useState(false);

  const raw = item.raw;
  const status = getApprovalStatusBadge(item.approveStatus);
  const volunteerBadge = getVolunteerBadge(item.volunteerApprovalStatus);
  const docs = buildHouseVisitDocuments(item, program);
  const uploadedDocCount = docs.filter((d) => Boolean(d.path)).length;

  const visitDateText = formatDisplayDate(item.visitDate);
  const courseText = item.courseInstitution?.trim() || 'No course info';
  const placeRaw = raw && 'Place' in raw ? strOrNull(raw.Place) : null;
  const placeDisplay = placeRaw && placeRaw.toLowerCase() !== 'unknown' ? placeRaw : null;
  const addressFallback = strOrNull(raw?.Address);
  const locationText =
    [item.district, placeDisplay].filter(Boolean).join(' · ') || addressFallback || '—';

  const livingSummary =
    [raw?.HouseType, raw?.Ownership, raw?.LivingCondition].filter(Boolean).join(' · ') || '—';

  const detailSections = buildDetailSections(item, raw);
  const familyMembers = getInlineFamilyFallback(raw);

  return (
    <View style={[styles.card, expanded && styles.cardExpanded]}>
      {/* 1. Card Header */}
      <View style={styles.cardHeader}>
        <View style={styles.identityCol}>
          <Text style={styles.studentName} numberOfLines={2}>
            {formatStudentTitleCase(item.studentName)}
          </Text>
          <Text style={styles.metaText} numberOfLines={1}>
            Visit {visitDateText} · {courseText}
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
              onPress={() => onEdit(item)}
              disabled={isMutating}
              hitSlop={{ top: 6, bottom: 6, left: 4, right: 4 }}
              accessibilityRole="button"
              accessibilityLabel={`Edit ${item.studentName}`}
            >
              <Ionicons name="create-outline" size={16} color="#B45309" />
            </TouchableOpacity>
          )}
          {onDelete && (
            <TouchableOpacity
              style={styles.deleteIconBtn}
              onPress={() => onDelete(item)}
              disabled={isMutating}
              hitSlop={{ top: 6, bottom: 6, left: 4, right: 4 }}
              accessibilityRole="button"
              accessibilityLabel={`Delete ${item.studentName}`}
            >
              <Ionicons name="trash-outline" size={16} color="#374151" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* 2. Main Summary */}
      <View style={styles.mainContent}>
        <View style={styles.kpiRow}>
          <View style={styles.kpiBox}>
            <Text style={styles.kpiLabel}>AVG INCOME &amp; FAMILY</Text>
            <Text style={styles.kpiValuePrimary}>
              {raw?.AverageIncome != null ? formatCurrency(raw.AverageIncome) : '—'}
              {raw?.Totalfamily ? <Text style={styles.kpiSub}> · {raw.Totalfamily} mem</Text> : null}
            </Text>
          </View>

          <View style={styles.kpiBox}>
            <Text style={styles.kpiLabel}>VULNERABILITY</Text>
            <Text style={styles.kpiValue} numberOfLines={2}>
              {raw?.HouseholdVulnerabilityLevel || '—'}
              {raw?.Recommendation ? (
                <Text style={styles.kpiSub}> · {raw.Recommendation}</Text>
              ) : null}
            </Text>
          </View>
        </View>

        <View style={styles.summaryRows}>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Location</Text>
            <Text style={styles.summaryValue} numberOfLines={2}>
              {locationText}
            </Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Supervisor</Text>
            <Text style={styles.summaryValue} numberOfLines={1}>
              {item.fieldSupervisorName || '—'}
            </Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Housing</Text>
            <Text style={styles.summaryValue} numberOfLines={2}>
              {livingSummary}
            </Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Volunteer Status</Text>
            <View
              style={[
                styles.miniPill,
                { backgroundColor: volunteerBadge.bg, borderColor: volunteerBadge.border },
              ]}
            >
              <Text style={[styles.miniPillText, { color: volunteerBadge.fg }]}>
                {volunteerBadge.label}
              </Text>
            </View>
          </View>
        </View>

        {item.rejectionRemark ? (
          <View style={styles.remarkBanner}>
            <Text style={styles.remarkBannerLabel}>Remark:</Text>
            <Text style={styles.remarkBannerText}>{item.rejectionRemark}</Text>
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
            {detailSections.map((sec, sIdx) => (
              <View
                key={sec.title}
                style={[styles.detailGroup, sIdx > 0 && styles.detailGroupDivider]}
              >
                <Text style={styles.detailGroupTitle}>{sec.title}</Text>
                {sec.fields.map((f) => (
                  <View key={f.label} style={styles.detailPair}>
                    <Text style={styles.detailLabel}>{f.label}: </Text>
                    <Text style={styles.detailValue}>{f.value}</Text>
                  </View>
                ))}
              </View>
            ))}

            {familyMembers.length > 0 && (
              <View style={[styles.detailGroup, styles.detailGroupDivider]}>
                <Text style={styles.detailGroupTitle}>
                  FAMILY COMPOSITION ({familyMembers.length})
                </Text>
                {familyMembers.map((m, idx) => (
                  <View key={`${m.FamilyID}-${idx}`} style={styles.familyMemberCard}>
                    <Text style={styles.familyMemberName}>
                      {m.Name || 'Member'}
                      {m.Relation ? ` (${m.Relation})` : ''}
                    </Text>
                    <Text style={styles.familyMemberMeta}>
                      {[
                        m.Age ? `Age: ${m.Age}` : null,
                        m.Education ? `Edu: ${m.Education}` : null,
                        m.Occupation ? `Occ: ${m.Occupation}` : null,
                        m.MonthlyIncome ? `Income: ${formatCurrency(m.MonthlyIncome)}` : null,
                      ]
                        .filter(Boolean)
                        .join(' · ') || 'No additional details'}
                    </Text>
                  </View>
                ))}
              </View>
            )}
          </View>
        )}
      </View>

      {/* 4. Actions Bar */}
      <View style={styles.actionsBar}>
        <DocumentsActionButton
          uploadedCount={uploadedDocCount}
          totalCount={docs.length}
          onPress={() => onViewDocuments(item)}
        />

        {canApprove && !status.isApproved && (
          <TouchableOpacity
            style={[styles.decisionBtn, styles.approveBtn]}
            onPress={() => onApprove(item)}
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
            onPress={() => onReject(item)}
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
    fontSize: platform.normalize.fontSize.small,
    lineHeight: platform.normalize.lineHeight.small,
    color: colors.textSecondary,
    marginTop: 1,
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
    alignItems: 'center',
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
  miniPill: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: radius.sm,
    borderWidth: 1,
  },
  miniPillText: {
    fontSize: typography.micro,
    fontWeight: '700',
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
  familyMemberCard: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.sm,
    paddingVertical: 6,
    marginTop: 4,
  },
  familyMemberName: {
    fontSize: typography.small,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  familyMemberMeta: {
    fontSize: typography.micro,
    color: colors.textSecondary,
    marginTop: 2,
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
