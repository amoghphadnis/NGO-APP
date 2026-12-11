/**
 * Volunteer Picker Modal
 *
 * Bottom-sheet modal for selecting a volunteer to assign or reassign.
 * Keeps the sticky Confirm CTA inside the Modal so selection and confirmation
 * happen seamlessly on both native and web.
 */

import { Ionicons } from '@expo/vector-icons';
import { useMemo } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import { colors } from '@/theme/colors';
import { withInterFontStyles } from '@/theme/interFont';
import { platform } from '@/theme/platform';
import { spacing } from '@/theme/spacing';
import { SelectListItemDto } from '@/types/payana';

export interface VolunteerPickerModalProps {
  visible: boolean;
  mode: 'assign' | 'reassign';
  studentName?: string | null;
  studentTaluka?: string | null;
  currentVolunteerName?: string | null;
  volunteers: SelectListItemDto[];
  loading: boolean;
  submitting?: boolean;
  selectedVolunteerId: number | null;
  onSelect: (volunteer: SelectListItemDto) => void;
  onConfirm: () => void;
  onClose: () => void;
}

function normalizeText(value: string): string {
  return value.trim().replace(/\s+/g, ' ').toLowerCase();
}

function extractTaluka(volunteerText: string): string {
  const match = /\(([^)]+)\)\s*$/.exec(volunteerText);
  return match ? match[1].trim() : '';
}

function stripTaluka(volunteerText: string): string {
  return normalizeText(volunteerText.replace(/\([^)]*\)\s*$/, ''));
}

function matchesTaluka(volunteerText: string, studentTaluka?: string | null): boolean {
  if (!studentTaluka?.trim()) return false;
  const volTaluka = extractTaluka(volunteerText);
  if (!volTaluka) return false;
  return normalizeText(volTaluka) === normalizeText(studentTaluka);
}

export function matchesCurrentVolunteer(
  volunteerText: string,
  currentVolunteerName?: string | null
): boolean {
  if (!currentVolunteerName?.trim()) return false;
  return normalizeText(volunteerText) === normalizeText(currentVolunteerName);
}

function findCurrentVolunteerValues(
  volunteers: SelectListItemDto[],
  currentVolunteerName?: string | null
): Set<string> {
  const matched = new Set<string>();
  if (!currentVolunteerName?.trim()) return matched;

  const exactMatches = volunteers.filter((v) =>
    matchesCurrentVolunteer(v.Text || '', currentVolunteerName)
  );
  if (exactMatches.length > 0) {
    exactMatches.forEach((v) => matched.add(String(v.Value)));
    return matched;
  }

  // Fallback when student's VolunteerName carries a different/stale taluka label
  // (e.g. "sham (Dharwad)" vs volunteer list "sham (Navalgund)"): only match when unique.
  const targetBase = stripTaluka(currentVolunteerName);
  if (!targetBase) return matched;
  const baseMatches = volunteers.filter((v) => stripTaluka(v.Text || '') === targetBase);
  if (baseMatches.length === 1) {
    matched.add(String(baseMatches[0].Value));
  }
  return matched;
}

export function getAvailableVolunteers(
  volunteers: SelectListItemDto[],
  mode: 'assign' | 'reassign',
  studentTaluka?: string | null,
  currentVolunteerName?: string | null
): SelectListItemDto[] {
  const currentValues =
    mode === 'reassign'
      ? findCurrentVolunteerValues(volunteers, currentVolunteerName)
      : new Set<string>();
  const filtered =
    currentValues.size > 0
      ? volunteers.filter((v) => !currentValues.has(String(v.Value)))
      : volunteers;

  if (!studentTaluka?.trim()) return filtered;
  return [...filtered].sort((a, b) => {
    const aMatch = matchesTaluka(a.Text || '', studentTaluka) ? 0 : 1;
    const bMatch = matchesTaluka(b.Text || '', studentTaluka) ? 0 : 1;
    return aMatch - bMatch;
  });
}

export default function VolunteerPickerModal({
  visible,
  mode,
  studentName,
  studentTaluka,
  currentVolunteerName,
  volunteers,
  loading,
  submitting = false,
  selectedVolunteerId,
  onSelect,
  onConfirm,
  onClose,
}: VolunteerPickerModalProps) {
  const currentVolunteerValues = useMemo(
    () =>
      mode === 'reassign'
        ? findCurrentVolunteerValues(volunteers, currentVolunteerName)
        : new Set<string>(),
    [volunteers, mode, currentVolunteerName],
  );

  const sortedVolunteers = useMemo(
    () => getAvailableVolunteers(volunteers, mode, studentTaluka, currentVolunteerName),
    [volunteers, mode, studentTaluka, currentVolunteerName],
  );

  const selectedVolunteer = useMemo(
    () => volunteers.find((v) => Number(v.Value) === selectedVolunteerId) ?? null,
    [volunteers, selectedVolunteerId],
  );

  const isSelectedSameAsCurrent =
    selectedVolunteer !== null &&
    mode === 'reassign' &&
    currentVolunteerValues.has(String(selectedVolunteer.Value));

  const canConfirm = selectedVolunteer !== null && !isSelectedSameAsCurrent && !submitting;

  const subtitle = [studentName?.trim() || 'Student', studentTaluka?.trim()]
    .filter(Boolean)
    .join(' · ');

  const renderItem = ({ item }: { item: SelectListItemDto }) => {
    const isSelected = Number(item.Value) === selectedVolunteerId;
    const isSameTaluka = matchesTaluka(item.Text || '', studentTaluka);

    return (
      <TouchableOpacity
        style={[styles.volunteerItem, isSelected && styles.volunteerItemSelected]}
        onPress={() => onSelect(item)}
        disabled={submitting}
        activeOpacity={0.75}
        accessibilityRole="radio"
        accessibilityState={{ selected: isSelected }}
      >
        <View style={[styles.volunteerAvatar, isSelected && styles.volunteerAvatarSelected]}>
          <Text style={[styles.volunteerAvatarText, isSelected && styles.volunteerAvatarTextSelected]}>
            {(item.Text || '?').trim().charAt(0).toUpperCase()}
          </Text>
        </View>

        <View style={styles.volunteerInfo}>
          <Text style={styles.volunteerName} numberOfLines={2}>
            {item.Text}
          </Text>
          {isSameTaluka && (
            <View style={styles.tagRow}>
              <View style={styles.talukaTag}>
                <Text style={styles.talukaTagText}>Same Taluka</Text>
              </View>
            </View>
          )}
        </View>

        <Ionicons
          name={isSelected ? 'checkmark-circle' : 'radio-button-off'}
          size={22}
          color={isSelected ? colors.primary : colors.disabled}
        />
      </TouchableOpacity>
    );
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      statusBarTranslucent
      onRequestClose={() => {
        if (!submitting) onClose();
      }}
    >
      <Pressable
        style={styles.overlay}
        onPress={() => {
          if (!submitting) onClose();
        }}
      >
        <Pressable style={styles.sheet} onPress={(e) => e.stopPropagation()}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerTextWrap}>
              <Text style={styles.title}>
                {mode === 'reassign' ? 'Reassign Volunteer' : 'Assign Volunteer'}
              </Text>
              <Text style={styles.subtitle} numberOfLines={1}>
                {subtitle}
              </Text>
            </View>
            <TouchableOpacity
              onPress={onClose}
              disabled={submitting}
              style={styles.closeButton}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              accessibilityRole="button"
              accessibilityLabel="Close volunteer picker"
            >
              <Ionicons name="close" size={20} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>

          {mode === 'reassign' && !!currentVolunteerName?.trim() && (
            <View style={styles.currentSection}>
              <View style={styles.currentCard}>
                <View style={styles.currentAvatar}>
                  <Text style={styles.currentAvatarText}>
                    {currentVolunteerName.trim().charAt(0).toUpperCase()}
                  </Text>
                </View>
                <View style={styles.currentCardInfo}>
                  <Text style={styles.currentEyebrow}>CURRENTLY ASSIGNED</Text>
                  <Text style={styles.currentName} numberOfLines={1}>
                    {currentVolunteerName}
                  </Text>
                </View>
                <View style={styles.currentPill}>
                  <Ionicons name="checkmark-circle" size={14} color={colors.brandNavy} />
                  <Text style={styles.currentPillText}>Current</Text>
                </View>
              </View>
            </View>
          )}

          {mode === 'reassign' && !loading && sortedVolunteers.length > 0 && (
            <View style={styles.listSectionHeader}>
              <Text style={styles.listSectionLabel}>
                SELECT NEW VOLUNTEER ({sortedVolunteers.length})
              </Text>
            </View>
          )}

          {/* Volunteer List */}
          {loading ? (
            <View style={styles.messageContainer}>
              <ActivityIndicator size="small" color={colors.primary} />
              <Text style={styles.messageText}>Loading volunteers...</Text>
            </View>
          ) : sortedVolunteers.length === 0 ? (
            <View style={styles.messageContainer}>
              <Ionicons name="people-outline" size={40} color={colors.textSecondary} />
              <Text style={styles.messageText}>
                {mode === 'reassign' && volunteers.length > 0
                  ? 'No other volunteers available in this district to reassign to'
                  : 'No volunteers available for this district'}
              </Text>
            </View>
          ) : (
            <FlatList
              data={sortedVolunteers}
              renderItem={renderItem}
              keyExtractor={(item) => item.Value}
              contentContainerStyle={styles.listContent}
              showsVerticalScrollIndicator={false}
            />
          )}

          {/* Sticky Confirm Footer INSIDE Modal */}
          <View style={styles.footer}>
            <TouchableOpacity
              style={[styles.confirmButton, !canConfirm && styles.confirmButtonDisabled]}
              onPress={onConfirm}
              disabled={!canConfirm}
              activeOpacity={0.85}
              accessibilityRole="button"
            >
              {submitting ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <>
                  <Ionicons
                    name="checkmark-circle-outline"
                    size={19}
                    color="#FFFFFF"
                  />
                  <Text style={styles.confirmButtonText} numberOfLines={1}>
                    {selectedVolunteer && !isSelectedSameAsCurrent
                      ? mode === 'reassign'
                        ? `Confirm Reassign to ${selectedVolunteer.Text}`
                        : `Confirm Assign to ${selectedVolunteer.Text}`
                      : mode === 'reassign'
                        ? 'Select a new volunteer to continue'
                        : 'Select a volunteer to continue'}
                  </Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create(
  withInterFontStyles({
    overlay: {
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.5)',
      justifyContent: 'flex-end',
    },
    sheet: {
      backgroundColor: colors.card,
      borderTopLeftRadius: 20,
      borderTopRightRadius: 20,
      maxHeight: '78%',
      overflow: 'hidden',
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.md,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
      gap: spacing.sm,
    },
    headerTextWrap: {
      flex: 1,
    },
    title: {
      fontSize: platform.normalize.fontSize.h3 ?? 18,
      fontWeight: '700',
      color: colors.textPrimary,
    },
    subtitle: {
      fontSize: 13,
      color: colors.textSecondary,
      marginTop: 2,
    },
    closeButton: {
      width: 36,
      height: 36,
      borderRadius: 18,
      backgroundColor: colors.background,
      alignItems: 'center',
      justifyContent: 'center',
    },
    currentSection: {
      paddingHorizontal: spacing.md,
      paddingTop: spacing.sm,
      paddingBottom: spacing.xs,
      backgroundColor: colors.background,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    currentCard: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
      backgroundColor: colors.brandTint + '66',
      borderWidth: 1,
      borderColor: colors.brandTint,
      borderRadius: 12,
      paddingHorizontal: 12,
      paddingVertical: 10,
    },
    currentAvatar: {
      width: 36,
      height: 36,
      borderRadius: 18,
      backgroundColor: colors.brandNavy,
      alignItems: 'center',
      justifyContent: 'center',
    },
    currentAvatarText: {
      fontSize: 14,
      fontWeight: '700',
      color: '#FFFFFF',
    },
    currentCardInfo: {
      flex: 1,
      gap: 2,
    },
    currentEyebrow: {
      fontSize: 10,
      fontWeight: '700',
      letterSpacing: 0.6,
      color: colors.brandNavy,
    },
    currentName: {
      fontSize: 14,
      fontWeight: '600',
      color: colors.textPrimary,
    },
    currentPill: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.brandTint,
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 999,
    },
    currentPillText: {
      fontSize: 11,
      fontWeight: '600',
      color: colors.brandNavy,
    },
    listSectionHeader: {
      paddingHorizontal: spacing.md,
      paddingTop: spacing.sm,
      paddingBottom: 4,
    },
    listSectionLabel: {
      fontSize: 11,
      fontWeight: '700',
      letterSpacing: 0.5,
      color: colors.textSecondary,
    },
    listContent: {
      padding: spacing.md,
      gap: spacing.sm,
    },
    volunteerItem: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 12,
      paddingHorizontal: 12,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.card,
      minHeight: 56,
      gap: spacing.sm,
    },
    volunteerItemSelected: {
      borderColor: colors.primary,
      backgroundColor: colors.primary + '0D',
    },
    volunteerAvatar: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: colors.brandTint,
      alignItems: 'center',
      justifyContent: 'center',
    },
    volunteerAvatarSelected: {
      backgroundColor: colors.primary,
    },
    volunteerAvatarText: {
      fontSize: 15,
      fontWeight: '700',
      color: colors.brandNavy,
    },
    volunteerAvatarTextSelected: {
      color: '#FFFFFF',
    },
    volunteerInfo: {
      flex: 1,
      gap: 4,
    },
    volunteerName: {
      fontSize: platform.normalize.fontSize.body ?? 15,
      fontWeight: '600',
      color: colors.textPrimary,
    },
    tagRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.xs,
      flexWrap: 'wrap',
    },
    talukaTag: {
      backgroundColor: colors.success + '20',
      paddingHorizontal: 8,
      paddingVertical: 2,
      borderRadius: 6,
    },
    talukaTagText: {
      fontSize: 11,
      fontWeight: '600',
      color: '#15803D',
    },
    messageContainer: {
      paddingVertical: spacing.xl * 2,
      paddingHorizontal: spacing.md,
      alignItems: 'center',
      gap: spacing.sm,
    },
    messageText: {
      fontSize: platform.normalize.fontSize.body ?? 15,
      color: colors.textSecondary,
      textAlign: 'center',
    },
    footer: {
      padding: spacing.md,
      borderTopWidth: 1,
      borderTopColor: colors.border,
      backgroundColor: colors.card,
    },
    confirmButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: spacing.xs,
      backgroundColor: colors.primary,
      height: platform.button.lg.height,
      paddingHorizontal: spacing.md,
      borderRadius: platform.button.lg.borderRadius,
    },
    confirmButtonDisabled: {
      backgroundColor: colors.disabled,
    },
    confirmButtonText: {
      fontSize: 15,
      fontWeight: '700',
      color: '#FFFFFF',
      flexShrink: 1,
    },
  }),
);
