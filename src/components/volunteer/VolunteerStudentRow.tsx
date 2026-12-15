import { Ionicons } from '@expo/vector-icons';
import { Linking, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { colors } from '@/theme/colors';
import { platform } from '@/theme/platform';
import { radius } from '@/theme/radius';
import { spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';
import { StudentListViewModel, StudentType } from '@/types/studentList';
import { withInterFontStyles } from '@/theme/interFont';

interface VolunteerStudentRowProps {
  student: StudentListViewModel;
  onHouseVisit: (
    studentId: number,
    studentType: StudentType,
    studentName: string,
    student?: StudentListViewModel
  ) => void;
  onView?: (student: StudentListViewModel) => void;
}

function formatLocationLine(student: StudentListViewModel): string {
  const area = [student.taluka, student.district]
    .map((s) => s?.trim())
    .filter(Boolean)
    .join(', ');
  const pin = student.pinCode?.trim();
  const location = area && pin ? `${area} (${pin})` : area || (pin ? `PIN ${pin}` : '');
  const mobile = student.mobile?.trim();
  if (mobile && location) return `${mobile} · ${location}`;
  return mobile || location || '—';
}

export function isStudentRejected(approveStatus?: string | null): boolean {
  return (approveStatus ?? '').trim().toLowerCase() === 'rejected';
}

export default function VolunteerStudentRow({
  student,
  onHouseVisit,
  onView,
}: VolunteerStudentRowProps) {
  const handleHouseVisit = () => {
    onHouseVisit(student.id, student.studentType, student.name, student);
  };

  const handleView = () => {
    if (onView) {
      onView(student);
    }
  };

  const handleOpenMaps = () => {
    const link = student.houseVisitLink?.trim();
    if (!link) return;
    if (!/^https?:\/\//i.test(link)) {
      console.warn('[VolunteerStudentRow] Invalid house visit link, skipping:', link);
      return;
    }
    Linking.openURL(link).catch((err) => {
      console.error('Failed to open maps:', err);
    });
  };

  const isRejected = isStudentRejected(student.approveStatus);
  const needsVisitAction = !student.isVisited || isRejected;
  const hasMapsLink = Boolean(student.houseVisitLink?.trim()) && needsVisitAction;
  const hasRemark = isRejected && Boolean(student.remark?.trim());
  const academicSummary = [
    student.college?.trim() || '—',
    student.income,
    `${student.percentage}%`,
  ].join(' · ');

  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <Text style={styles.studentName} numberOfLines={2}>
          {student.name}
        </Text>
        {isRejected && (
          <View style={styles.rejectedBadge}>
            <Text style={styles.rejectedBadgeText}>Rejected</Text>
          </View>
        )}
      </View>

      <View style={styles.metaRow}>
        <Ionicons name="call-outline" size={14} color={colors.textSecondary} />
        <Text style={styles.metaText} numberOfLines={2}>
          {formatLocationLine(student)}
        </Text>
      </View>

      <View style={styles.metaRow}>
        <Ionicons name="location-outline" size={14} color={colors.textSecondary} />
        <Text style={styles.metaText} numberOfLines={2}>
          {student.address?.trim() || '—'}
        </Text>
      </View>

      <View style={styles.metaRow}>
        <Ionicons name="school-outline" size={14} color={colors.textSecondary} />
        <Text style={styles.metaText} numberOfLines={2}>
          {academicSummary}
        </Text>
      </View>

      {hasRemark && (
        <View style={styles.remarkBox}>
          <Ionicons name="chatbubble-ellipses-outline" size={14} color="#B91C1C" />
          <Text style={styles.remarkText} numberOfLines={3}>
            Remark: {student.remark.trim()}
          </Text>
        </View>
      )}

      <View style={styles.actionRow}>
        <TouchableOpacity
          style={[styles.actionButton, styles.detailsButton]}
          onPress={handleView}
          activeOpacity={0.8}
          hitSlop={platform.button.verticalSmHitSlop}
        >
          <Ionicons name="eye-outline" size={15} color={colors.primary} />
          <Text style={styles.detailsButtonText}>Details</Text>
        </TouchableOpacity>

        {hasMapsLink && (
          <TouchableOpacity
            style={[styles.actionButton, styles.mapsButton]}
            onPress={handleOpenMaps}
            activeOpacity={0.8}
            hitSlop={platform.button.verticalSmHitSlop}
          >
            <Ionicons name="navigate" size={14} color="#FFFFFF" />
            <Text style={styles.actionButtonText}>Map</Text>
          </TouchableOpacity>
        )}

        {needsVisitAction && (
          <TouchableOpacity
            style={[
              styles.actionButton,
              isRejected ? styles.revisitButton : styles.visitButton,
            ]}
            onPress={handleHouseVisit}
            activeOpacity={0.8}
            hitSlop={platform.button.verticalSmHitSlop}
          >
            <Ionicons
              name={isRejected ? 'refresh' : 'home'}
              size={14}
              color={isRejected ? '#1F2937' : '#FFFFFF'}
            />
            <Text
              style={[
                styles.actionButtonText,
                isRejected && styles.revisitButtonText,
              ]}
            >
              {isRejected ? 'Revisit' : 'Visit'}
            </Text>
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
    padding: spacing.md,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
    ...(platform.elevation.card as any),
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.sm,
    marginBottom: spacing.xs,
  },
  studentName: {
    flex: 1,
    fontSize: platform.normalize.fontSize.body,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  rejectedBadge: {
    backgroundColor: '#FEE2E2',
    borderWidth: 1,
    borderColor: '#FCA5A5',
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radius.sm,
  },
  rejectedBadgeText: {
    fontSize: typography.micro,
    fontWeight: '700',
    color: '#B91C1C',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 6,
    marginTop: 4,
  },
  metaText: {
    flex: 1,
    fontSize: platform.normalize.fontSize.caption,
    color: colors.textSecondary,
    lineHeight: 18,
  },
  remarkBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 6,
    marginTop: spacing.xs,
    padding: spacing.xs + 2,
    borderRadius: radius.md,
    backgroundColor: '#FEF2F2',
  },
  remarkText: {
    flex: 1,
    fontSize: platform.normalize.fontSize.caption,
    color: '#991B1B',
    lineHeight: 17,
  },
  actionRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.sm,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    minHeight: platform.button.sm.minHeight,
    paddingVertical: 0,
    paddingHorizontal: platform.button.sm.paddingHorizontal,
    borderRadius: platform.button.sm.borderRadius,
  },
  detailsButton: {
    backgroundColor: '#EEF2FF',
    borderWidth: 1,
    borderColor: colors.primary + '40',
  },
  detailsButtonText: {
    fontSize: platform.normalize.fontSize.caption,
    color: colors.primary,
    fontWeight: '600',
  },
  mapsButton: {
    backgroundColor: '#34A853',
  },
  visitButton: {
    backgroundColor: colors.primary,
  },
  revisitButton: {
    backgroundColor: '#FBBF24',
  },
  revisitButtonText: {
    color: '#1F2937',
  },
  actionButtonText: {
    fontSize: platform.normalize.fontSize.caption,
    color: '#FFFFFF',
    fontWeight: '600',
  },
}));
