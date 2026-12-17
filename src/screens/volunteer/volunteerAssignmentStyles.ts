import { StyleSheet } from 'react-native';
import { colors } from '@/theme/colors';
import { withInterFontStyles } from '@/theme/interFont';
import { platform } from '@/theme/platform';
import { spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';
import { radius } from '@/theme/radius';

export const styles = StyleSheet.create(
  withInterFontStyles({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    controlsHeader: {
      backgroundColor: colors.card,
      paddingHorizontal: spacing.md,
      paddingTop: spacing.sm + 4,
      paddingBottom: spacing.sm + 4,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
      gap: spacing.sm,
    },
    programHeaderRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
    },
    programIconWell: {
      width: 36,
      height: 36,
      borderRadius: radius.sm,
      backgroundColor: colors.brandTint,
      alignItems: 'center',
      justifyContent: 'center',
    },
    programTitleWrap: {
      flex: 1,
    },
    programTitle: {
      fontSize: platform.normalize.fontSize.h3,
      fontWeight: '700',
      color: colors.textPrimary,
    },
    programSubtitle: {
      fontSize: typography.small,
      color: colors.textSecondary,
      marginTop: 1,
    },
    districtButton: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.background,
      borderRadius: radius.md,
      borderWidth: 1,
      borderColor: colors.border,
      paddingHorizontal: 12,
      height: platform.input.height,
      gap: spacing.xs,
    },
    districtLabel: {
      fontSize: typography.caption,
      fontWeight: '600',
      color: colors.textSecondary,
    },
    districtValue: {
      flex: 1,
      fontSize: platform.normalize.fontSize.body,
      fontWeight: '600',
      color: colors.textPrimary,
    },
    districtLoading: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
      height: platform.input.height,
    },
    districtLoadingText: {
      fontSize: typography.body,
      color: colors.textSecondary,
    },
    districtErrorBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.xs,
      paddingVertical: spacing.sm,
    },
    districtErrorText: {
      fontSize: typography.caption,
      fontWeight: '600',
      color: colors.error,
    },
    statusTabsBar: {
      flexDirection: 'row',
      backgroundColor: colors.background,
      borderRadius: radius.md,
      padding: 4,
      gap: 2,
    },
    statusTab: {
      flexGrow: 1,
      paddingVertical: 8,
      paddingHorizontal: 6,
      borderRadius: radius.md,
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: 36,
    },
    statusTabActive: {
      backgroundColor: colors.card,
      ...platform.elevation.card,
    },
    statusTabText: {
      fontSize: typography.small,
      fontWeight: '600',
      color: colors.textSecondary,
    },
    statusTabTextActive: {
      color: colors.primary,
      fontWeight: '700',
    },
    talukaScroll: {
      flexGrow: 0,
    },
    talukaRow: {
      gap: spacing.xs,
      paddingVertical: 2,
    },
    talukaChip: {
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: radius.sm,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.card,
    },
    talukaChipActive: {
      backgroundColor: colors.brandTint,
      borderColor: colors.primary,
    },
    talukaChipText: {
      fontSize: typography.small,
      fontWeight: '600',
      color: colors.textSecondary,
    },
    talukaChipTextActive: {
      color: colors.brandNavy,
    },
    toastBanner: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
      marginHorizontal: spacing.md,
      marginTop: spacing.sm,
      paddingHorizontal: 12,
      paddingVertical: 10,
      borderRadius: radius.md,
    },
    toastSuccess: {
      backgroundColor: colors.brandNavy,
    },
    toastError: {
      backgroundColor: colors.error,
    },
    toastText: {
      flex: 1,
      fontSize: typography.caption,
      fontWeight: '600',
      color: '#FFFFFF',
    },
    listBody: {
      flex: 1,
    },
    listContent: {
      flexGrow: 1,
      padding: spacing.md,
      paddingBottom: 0,
      gap: spacing.sm + 4,
    },
    listFooter: {
      marginTop: 'auto',
      marginHorizontal: -spacing.md,
    },
    listContentEmpty: {
      flexGrow: 1,
    },
    studentCard: {
      backgroundColor: colors.card,
      borderRadius: radius.md,
      padding: spacing.md,
      borderWidth: 1,
      borderColor: colors.border,
      gap: spacing.sm,
      ...platform.elevation.card,
    },
    cardTopRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      gap: spacing.sm,
    },
    cardIdentity: {
      flex: 1,
      gap: 4,
    },
    studentName: {
      fontSize: platform.normalize.fontSize.body,
      fontWeight: '700',
      color: colors.textPrimary,
    },
    subMetaRow: {
      flexDirection: 'row',
      alignItems: 'center',
      flexWrap: 'wrap',
      gap: spacing.xs,
    },
    sourceChip: {
      backgroundColor: colors.background,
      paddingHorizontal: 8,
      paddingVertical: 2,
      borderRadius: radius.sm,
    },
    sourceChipText: {
      fontSize: typography.micro,
      fontWeight: '600',
      color: colors.textSecondary,
    },
    talukaInline: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 2,
    },
    talukaInlineText: {
      fontSize: typography.small,
      color: colors.textSecondary,
    },
    statusBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: radius.sm,
    },
    statusPending: {
      backgroundColor: colors.warning + '20',
    },
    statusAssigned: {
      backgroundColor: colors.primary + '15',
    },
    statusVisited: {
      backgroundColor: colors.success + '20',
    },
    statusText: {
      fontSize: typography.micro,
      fontWeight: '700',
    },
    statusTextPending: {
      color: '#B45309',
    },
    statusTextAssigned: {
      color: colors.primary,
    },
    statusTextVisited: {
      color: '#15803D',
    },
    infoGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      rowGap: 6,
      columnGap: spacing.sm,
    },
    infoCell: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
      width: '47%',
    },
    infoText: {
      flex: 1,
      fontSize: typography.caption,
      color: colors.textSecondary,
    },
    remarkBox: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: 6,
      backgroundColor: colors.background,
      paddingHorizontal: 10,
      paddingVertical: 8,
      borderRadius: radius.md,
    },
    remarkText: {
      flex: 1,
      fontSize: typography.small,
      color: colors.textSecondary,
    },
    visitedFooter: {
      paddingTop: spacing.sm,
      borderTopWidth: 1,
      borderTopColor: colors.border,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    visitedVolunteerText: {
      fontSize: typography.caption,
      fontWeight: '600',
      color: '#15803D',
    },
    cardFooter: {
      paddingTop: spacing.sm,
      borderTopWidth: 1,
      borderTopColor: colors.border,
      gap: spacing.sm,
    },
    assignedRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      backgroundColor: colors.brandTint,
      paddingHorizontal: 10,
      paddingVertical: 7,
      borderRadius: radius.md,
    },
    assignedText: {
      flex: 1,
      fontSize: typography.caption,
      color: colors.brandNavy,
    },
    assignedName: {
      fontWeight: '700',
    },
    actionRow: {
      flexDirection: 'row',
      gap: spacing.sm,
    },
    actionBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
      minHeight: platform.button.md.minHeight,
      borderRadius: platform.button.md.borderRadius,
      borderWidth: 1,
    },
    assignBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
      minHeight: platform.button.md.minHeight,
      borderRadius: platform.button.md.borderRadius,
      backgroundColor: colors.primary,
    },
    assignBtnText: {
      fontSize: typography.body,
      fontWeight: '700',
      color: '#FFFFFF',
    },
    reassignBtn: {
      flex: 1,
      borderColor: colors.primary,
      backgroundColor: colors.card,
    },
    reassignBtnText: {
      fontSize: typography.body,
      fontWeight: '700',
      color: colors.primary,
    },
    cancelBtn: {
      paddingHorizontal: spacing.md,
      borderColor: colors.error + '60',
      backgroundColor: colors.card,
    },
    cancelBtnText: {
      fontSize: typography.body,
      fontWeight: '700',
      color: colors.error,
    },
    loadingContainer: {
      paddingVertical: spacing.xl * 2,
      alignItems: 'center',
      gap: spacing.sm,
    },
    loadingText: {
      fontSize: typography.body,
      color: colors.textSecondary,
    },
    retryButton: {
      minHeight: platform.button.md.minHeight,
      paddingHorizontal: spacing.lg,
      backgroundColor: colors.primary,
      borderRadius: platform.button.md.borderRadius,
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: spacing.xs,
    },
    retryButtonText: {
      color: '#FFFFFF',
      fontSize: typography.body,
      fontWeight: '700',
    },
    // ── District Bottom Sheet ──────────────────────────────────────────────
    modalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.5)',
      justifyContent: 'flex-end',
    },
    districtSheet: {
      backgroundColor: colors.card,
      borderTopLeftRadius: radius.lg,
      borderTopRightRadius: radius.lg,
      maxHeight: '65%',
      overflow: 'hidden',
    },
    sheetHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.md,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    sheetTitle: {
      fontSize: platform.normalize.fontSize.h3,
      fontWeight: '700',
      color: colors.textPrimary,
    },
    sheetCloseBtn: {
      width: 36,
      height: 36,
      borderRadius: radius.full,
      backgroundColor: colors.background,
      alignItems: 'center',
      justifyContent: 'center',
    },
    districtListContent: {
      padding: spacing.md,
      gap: spacing.xs,
    },
    districtOption: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 14,
      paddingVertical: 14,
      borderRadius: radius.md,
      minHeight: 48,
    },
    districtOptionActive: {
      backgroundColor: colors.primary + '12',
    },
    districtOptionText: {
      fontSize: platform.normalize.fontSize.body,
      fontWeight: '500',
      color: colors.textPrimary,
    },
    districtOptionTextActive: {
      color: colors.primary,
      fontWeight: '700',
    },
    // ── Cancel Confirmation Dialog ─────────────────────────────────────────
    dialogOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.5)',
      justifyContent: 'center',
      alignItems: 'center',
      padding: spacing.lg,
    },
    dialogCard: {
      width: '100%',
      maxWidth: 380,
      backgroundColor: colors.card,
      borderRadius: radius.lg,
      padding: spacing.md + 4,
      gap: spacing.md,
    },
    dialogHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
    },
    dialogIconWell: {
      width: 36,
      height: 36,
      borderRadius: radius.lg,
      backgroundColor: colors.error + '18',
      alignItems: 'center',
      justifyContent: 'center',
    },
    dialogTitle: {
      fontSize: typography.h3,
      fontWeight: '700',
      color: colors.textPrimary,
    },
    dialogMessage: {
      fontSize: typography.body,
      lineHeight: 20,
      color: colors.textSecondary,
    },
    dialogBold: {
      fontWeight: '700',
      color: colors.textPrimary,
    },
    dialogActions: {
      flexDirection: 'row',
      gap: spacing.sm,
    },
    dialogSecondaryBtn: {
      flex: 1,
      minHeight: platform.button.md.minHeight,
      borderRadius: platform.button.md.borderRadius,
      borderWidth: 1,
      borderColor: colors.border,
      alignItems: 'center',
      justifyContent: 'center',
    },
    dialogSecondaryText: {
      fontSize: typography.body,
      fontWeight: '600',
      color: colors.textPrimary,
    },
    dialogDangerBtn: {
      flex: 1,
      minHeight: platform.button.md.minHeight,
      borderRadius: platform.button.md.borderRadius,
      backgroundColor: colors.error,
      alignItems: 'center',
      justifyContent: 'center',
    },
    dialogDangerText: {
      fontSize: typography.body,
      fontWeight: '700',
      color: '#FFFFFF',
    },
  }),
);

