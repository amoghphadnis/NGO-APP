import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import {
  Linking,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import { isStudentRejected } from '@/components/volunteer/VolunteerStudentRow';
import { colors } from '@/theme/colors';
import { platform } from '@/theme/platform';
import { radius } from '@/theme/radius';
import { spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';
import { StudentListViewModel, StudentType } from '@/types/studentList';
import { withInterFontStyles } from '@/theme/interFont';

interface StudentDetailModalProps {
  visible: boolean;
  student: StudentListViewModel | null;
  onClose: () => void;
}

const PROGRAM_LABELS: Record<StudentType, string> = {
  puc: 'PUC',
  payana: 'PAYANA',
  professional: 'PROFESSIONAL',
  semiProfessional: 'SEMI-PROF',
};

function getStatusDisplay(student: StudentListViewModel): {
  label: string;
  bg: string;
  fg: string;
} {
  if (isStudentRejected(student.approveStatus)) {
    return { label: 'Rejected', bg: '#FEE2E2', fg: '#B91C1C' };
  }
  if (student.isVisited) {
    return { label: 'Visited', bg: '#E8F5E9', fg: '#2E7D32' };
  }
  return { label: 'Pending', bg: '#FEF3C7', fg: '#B45309' };
}

export default function StudentDetailModal({
  visible,
  student,
  onClose,
}: StudentDetailModalProps) {
  if (!student) return null;

  const status = getStatusDisplay(student);
  const mobile = student.mobile?.trim();
  const houseVisitLink = student.houseVisitLink?.trim();
  const hasHttpLink = Boolean(houseVisitLink && /^https?:\/\//i.test(houseVisitLink));
  const isRejected = isStudentRejected(student.approveStatus);
  const remark = student.remark?.trim();

  const handleCall = () => {
    if (!mobile) return;
    Linking.openURL(`tel:${mobile}`).catch((err) => {
      console.warn('[StudentDetailModal] Failed to open dialer:', err);
    });
  };

  const handleOpenLink = () => {
    if (!houseVisitLink || !hasHttpLink) return;
    Linking.openURL(houseVisitLink).catch((err) => {
      console.warn('[StudentDetailModal] Failed to open link:', err);
    });
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <TouchableOpacity
        style={styles.backdrop}
        activeOpacity={1}
        onPress={onClose}
      >
        <TouchableOpacity
          activeOpacity={1}
          style={styles.dialog}
          onPress={(e) => e.stopPropagation()}
        >
          {/* Compact Header */}
          <View style={styles.header}>
            <View style={styles.headerIdentity}>
              <Text style={styles.studentName} numberOfLines={2}>
                {student.name}
              </Text>
              <View style={styles.badgeRow}>
                <View style={styles.programBadge}>
                  <Text style={styles.programBadgeText}>
                    {PROGRAM_LABELS[student.studentType]}
                  </Text>
                </View>
                <View style={[styles.statusBadge, { backgroundColor: status.bg }]}>
                  <Text style={[styles.statusBadgeText, { color: status.fg }]}>
                    {status.label}
                  </Text>
                </View>
              </View>
            </View>

            <TouchableOpacity
              style={styles.closeButton}
              onPress={onClose}
              activeOpacity={0.7}
              accessibilityRole="button"
              accessibilityLabel="Close student details"
            >
              <Ionicons name="close" size={22} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>

          {/* Unified Grid Content */}
          <ScrollView
            style={styles.scrollArea}
            contentContainerStyle={styles.gridContent}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.twoColRow}>
              <View style={styles.colCell}>
                <Text style={styles.fieldLabel}>MOBILE</Text>
                {mobile ? (
                  <TouchableOpacity
                    style={styles.tappableRow}
                    onPress={handleCall}
                    activeOpacity={0.7}
                  >
                    <Text style={styles.linkText} numberOfLines={1}>
                      {mobile}
                    </Text>
                    <Ionicons name="call-outline" size={14} color={colors.primary} />
                  </TouchableOpacity>
                ) : (
                  <Text style={styles.fieldValue}>—</Text>
                )}
              </View>

              <View style={styles.colCell}>
                <Text style={styles.fieldLabel}>DISTRICT</Text>
                <Text style={styles.fieldValue} numberOfLines={2}>
                  {student.district?.trim() || '—'}
                </Text>
              </View>
            </View>

            <View style={styles.twoColRow}>
              <View style={styles.colCell}>
                <Text style={styles.fieldLabel}>TALUKA</Text>
                <Text style={styles.fieldValue} numberOfLines={2}>
                  {student.taluka?.trim() || '—'}
                </Text>
              </View>

              <View style={styles.colCell}>
                <Text style={styles.fieldLabel}>PIN CODE</Text>
                <Text style={styles.fieldValue} numberOfLines={1}>
                  {student.pinCode?.trim() || '—'}
                </Text>
              </View>
            </View>

            <View style={styles.twoColRow}>
              <View style={styles.colCell}>
                <Text style={styles.fieldLabel}>PLACE</Text>
                <Text style={styles.fieldValue} numberOfLines={2}>
                  {student.place?.trim() || '—'}
                </Text>
              </View>

              <View style={styles.colCell}>
                <Text style={styles.fieldLabel}>FAMILY INCOME</Text>
                <Text style={styles.fieldValue} numberOfLines={1}>
                  {student.income || '—'}
                </Text>
              </View>
            </View>

            <View style={styles.twoColRow}>
              <View style={styles.colCell}>
                <Text style={styles.fieldLabel}>COLLEGE</Text>
                <Text style={styles.fieldValue} numberOfLines={3}>
                  {student.college?.trim() || '—'}
                </Text>
              </View>

              <View style={styles.colCell}>
                <Text style={styles.fieldLabel}>PERCENTAGE</Text>
                <Text style={styles.fieldValue} numberOfLines={1}>
                  {student.percentage ? `${student.percentage}%` : '—'}
                </Text>
              </View>
            </View>

            <View style={styles.fullRow}>
              <Text style={styles.fieldLabel}>ADDRESS</Text>
              <Text style={styles.fieldValue}>
                {student.address?.trim() || '—'}
              </Text>
            </View>

            {Boolean(houseVisitLink) && (
              <View style={styles.fullRow}>
                <Text style={styles.fieldLabel}>HOUSE VISIT LINK</Text>
                {hasHttpLink ? (
                  <TouchableOpacity
                    style={styles.tappableRow}
                    onPress={handleOpenLink}
                    activeOpacity={0.7}
                  >
                    <Text style={styles.linkText}>Open Location Link</Text>
                    <Ionicons name="open-outline" size={14} color={colors.primary} />
                  </TouchableOpacity>
                ) : (
                  <Text style={styles.fieldValue} numberOfLines={2}>
                    {houseVisitLink}
                  </Text>
                )}
              </View>
            )}

            {isRejected && Boolean(remark) && (
              <View style={[styles.fullRow, styles.lastRow]}>
                <Text style={[styles.fieldLabel, { color: '#B91C1C' }]}>
                  REJECTION REMARK
                </Text>
                <Text style={[styles.fieldValue, { color: '#991B1B' }]}>
                  {remark}
                </Text>
              </View>
            )}
          </ScrollView>

          {/* Footer */}
          <View style={styles.footer}>
            <TouchableOpacity
              style={styles.footerCloseBtn}
              onPress={onClose}
              activeOpacity={0.8}
            >
              <Text style={styles.footerCloseText}>Close</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </TouchableOpacity>
    </Modal>
  );
}

const styles = StyleSheet.create(
  withInterFontStyles({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.md,
  },
  dialog: {
    width: '100%',
    maxWidth: 440,
    maxHeight: '86%',
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    overflow: 'hidden',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.2,
        shadowRadius: 12,
      },
      android: { elevation: 10 },
    }),
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm + 2,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    gap: spacing.sm,
  },
  headerIdentity: {
    flex: 1,
  },
  studentName: {
    fontSize: platform.normalize.fontSize.h3,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginTop: 6,
  },
  programBadge: {
    backgroundColor: colors.brandTint,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: radius.sm,
  },
  programBadgeText: {
    fontSize: typography.micro,
    fontWeight: '700',
    color: colors.brandNavy,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: radius.sm,
  },
  statusBadgeText: {
    fontSize: typography.micro,
    fontWeight: '700',
  },
  closeButton: {
    width: 36,
    height: 36,
    borderRadius: radius.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollArea: {
    flexGrow: 0,
  },
  gridContent: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  twoColRow: {
    flexDirection: 'row',
    gap: spacing.md,
    paddingVertical: spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  colCell: {
    flex: 1,
    minWidth: 0,
  },
  fullRow: {
    paddingVertical: spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  lastRow: {
    borderBottomWidth: 0,
  },
  fieldLabel: {
    fontSize: typography.micro,
    fontWeight: '600',
    color: colors.textSecondary,
    letterSpacing: 0.4,
    marginBottom: 2,
  },
  fieldValue: {
    fontSize: platform.normalize.fontSize.caption,
    fontWeight: '600',
    color: colors.textPrimary,
    lineHeight: 19,
  },
  tappableRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingVertical: 1,
  },
  linkText: {
    fontSize: platform.normalize.fontSize.caption,
    fontWeight: '600',
    color: colors.primary,
  },
  footer: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.background,
  },
  footerCloseBtn: {
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    paddingVertical: spacing.sm,
    minHeight: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footerCloseText: {
    color: colors.card,
    fontSize: platform.normalize.fontSize.body,
    fontWeight: '600',
  },
}));
