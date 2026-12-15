import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { Linking, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import AccordionToggleRow from '@/components/approval/AccordionToggleRow';
import {
  formatStudentTitleCase,
  getApprovalStatusBadge,
} from '@/components/approval/approvalCardUtils';
import DocumentsActionButton from '@/components/approval/DocumentsActionButton';
import { StudentDocumentItem } from '@/components/approval/StudentDocumentsModal';
import { colors } from '@/theme/colors';
import { withInterFontStyles } from '@/theme/interFont';
import { platform } from '@/theme/platform';
import { spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';
import { radius } from '@/theme/radius';

export interface RenewalCardKpi {
  label: string;
  value: string;
  sub?: string | null;
  primary?: boolean;
}

export interface RenewalCardSummaryRow {
  label: string;
  value?: string | null;
  phone?: string | null;
}

export interface RenewalCardDetailField {
  label: string;
  value: string | null;
}

export interface RenewalCardDetailSection {
  title: string;
  fields: RenewalCardDetailField[];
}

export interface RenewalCardShellProps {
  studentName: string | null | undefined;
  metaText: string;
  approveStatus: string | null | undefined;
  canApprove: boolean;
  isMutating?: boolean;
  kpis: [RenewalCardKpi, RenewalCardKpi];
  summaryRows: RenewalCardSummaryRow[];
  remark?: string | null;
  detailSections: RenewalCardDetailSection[];
  documents: StudentDocumentItem[];
  onViewDocuments: () => void;
  onApprove: () => void;
  onReject: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
}

/**
 * Shared 4-part expandable approval card shell matching PucApprovalCard / HouseVisitApprovalCard:
 * Header (with Edit/Delete) -> Main Summary KPIs & Rows -> Details Accordion -> Actions Bar.
 */
export default function RenewalCardShell({
  studentName,
  metaText,
  approveStatus,
  canApprove,
  isMutating = false,
  kpis,
  summaryRows,
  remark,
  detailSections,
  documents,
  onViewDocuments,
  onApprove,
  onReject,
  onEdit,
  onDelete,
}: RenewalCardShellProps) {
  const [expanded, setExpanded] = useState(false);

  const displayName = formatStudentTitleCase(studentName);
  const status = getApprovalStatusBadge(approveStatus);
  const uploadedDocCount = documents.filter((d) => Boolean(d.path)).length;

  const nonEmptySections = detailSections
    .map((sec) => ({
      ...sec,
      fields: sec.fields.filter((f) => Boolean(f.value && f.value.trim() && f.value !== '—')),
    }))
    .filter((sec) => sec.fields.length > 0);

  const handleCall = (phone: string) => {
    const trimmed = phone.trim();
    if (!trimmed) return;
    Linking.openURL(`tel:${trimmed}`).catch((err) => {
      console.warn('[RenewalCardShell] Failed to open dialer:', err);
    });
  };

  return (
    <View style={[styles.card, expanded && styles.cardExpanded]}>
      {/* 1. Card Header */}
      <View style={styles.cardHeader}>
        <View style={styles.identityCol}>
          <Text style={styles.studentName} numberOfLines={2}>
            {displayName}
          </Text>
          <Text style={styles.metaText} numberOfLines={1}>
            {metaText}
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
              onPress={onEdit}
              disabled={isMutating}
              hitSlop={{ top: 6, bottom: 6, left: 4, right: 4 }}
              accessibilityRole="button"
              accessibilityLabel={`Edit ${displayName}`}
            >
              <Ionicons name="create-outline" size={16} color="#B45309" />
            </TouchableOpacity>
          )}
          {onDelete && (
            <TouchableOpacity
              style={styles.deleteIconBtn}
              onPress={onDelete}
              disabled={isMutating}
              hitSlop={{ top: 6, bottom: 6, left: 4, right: 4 }}
              accessibilityRole="button"
              accessibilityLabel={`Delete ${displayName}`}
            >
              <Ionicons name="trash-outline" size={16} color="#374151" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* 2. Main Content (Key Decision Summary) */}
      <View style={styles.mainContent}>
        <View style={styles.kpiRow}>
          {kpis.map((kpi, idx) => (
            <View key={idx} style={styles.kpiBox}>
              <Text style={styles.kpiLabel}>{kpi.label}</Text>
              <Text
                style={kpi.primary ? styles.kpiValuePrimary : styles.kpiValue}
                numberOfLines={2}
              >
                {kpi.value}
                {kpi.sub ? <Text style={styles.kpiSub}> {kpi.sub}</Text> : null}
              </Text>
            </View>
          ))}
        </View>

        <View style={styles.summaryRows}>
          {summaryRows.map((row, idx) => (
            <View key={idx} style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>{row.label}</Text>
              {row.phone ? (
                <TouchableOpacity onPress={() => handleCall(row.phone!)} activeOpacity={0.7}>
                  <Text style={styles.phoneLink}>{row.phone}</Text>
                </TouchableOpacity>
              ) : (
                <Text style={styles.summaryValue} numberOfLines={2}>
                  {row.value?.trim() || '—'}
                </Text>
              )}
            </View>
          ))}
        </View>

        {remark?.trim() ? (
          <View style={styles.remarkBanner}>
            <Text style={styles.remarkBannerLabel}>Remark:</Text>
            <Text style={styles.remarkBannerText}>{remark.trim()}</Text>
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
            {nonEmptySections.length === 0 ? (
              <Text style={styles.emptyDetailsText}>No additional details available.</Text>
            ) : (
              nonEmptySections.map((sec, idx) => (
                <View
                  key={sec.title}
                  style={[styles.detailGroup, idx > 0 && styles.detailGroupDivider]}
                >
                  <Text style={styles.detailGroupTitle}>{sec.title}</Text>
                  {sec.fields.map((field) => (
                    <View key={field.label} style={styles.detailPair}>
                      <Text style={styles.detailLabel}>{field.label}: </Text>
                      <Text style={styles.detailValue}>{field.value}</Text>
                    </View>
                  ))}
                </View>
              ))
            )}
          </View>
        )}
      </View>

      {/* 4. Actions Bar */}
      <View style={styles.actionsBar}>
        <DocumentsActionButton
          uploadedCount={uploadedDocCount}
          totalCount={documents.length}
          onPress={onViewDocuments}
        />

        {canApprove && !status.isApproved && (
          <TouchableOpacity
            style={[styles.decisionBtn, styles.approveBtn]}
            onPress={onApprove}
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
            onPress={onReject}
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
  emptyDetailsText: {
    fontSize: typography.small,
    color: colors.textSecondary,
    paddingVertical: spacing.xs,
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
