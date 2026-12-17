/**
 * Admin Student Tracking Screen (Design B)
 *
 * Single-screen category dropdown + search + status filters + student status cards.
 * Uses /api/student-tracking/* (overview + 9 category endpoints).
 * Restricted to Admin / Admin(CEO) matching the existing Admin menu.
 */

import { Ionicons } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';
import { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  STUDENT_TRACKING_CATEGORIES,
  StudentTrackingCategory,
  TrackedStudentRow,
  studentTrackingApi,
} from '@/api/admin/studentTrackingApi';
import AppFooter from '@/components/common/AppFooter';
import ModalSelectField from '@/components/common/ModalSelectField';
import AppTopBar from '@/components/layout/AppTopBar';
import { useAuthStore } from '@/store/useAuthStore';
import { colors } from '@/theme/colors';
import { platform } from '@/theme/platform';
import { spacing } from '@/theme/spacing';
import { radius } from '@/theme/radius';
import { safeGoBack } from '@/utils/navigateToDashboard';
import { isAdminRole } from '@/utils/roleUtils';
import { withInterFontStyles } from '@/theme/interFont';

type StatusFilter = 'All' | 'Pending' | 'Approved' | 'Rejected';
const STATUS_FILTERS: readonly StatusFilter[] = ['All', 'Pending', 'Approved', 'Rejected'];
const PAGE_SIZE = 10;

function getStatusBadgeColors(status: string): { bg: string; fg: string } {
  const lower = status.toLowerCase();
  if (lower.includes('approv')) {
    return { bg: '#E8F5E9', fg: '#2E7D32' };
  }
  if (lower.includes('reject')) {
    return { bg: '#FFEBEE', fg: '#C62828' };
  }
  return { bg: '#FFF8E1', fg: '#B45309' };
}

function matchesStatus(status: string, filter: StatusFilter): boolean {
  if (filter === 'All') return true;
  const lower = status.toLowerCase();
  if (filter === 'Approved') return lower.includes('approv');
  if (filter === 'Rejected') return lower.includes('reject');
  return !lower.includes('approv') && !lower.includes('reject');
}

export default function StudentTrackingScreen() {
  const user = useAuthStore((s) => s.user);
  const userIsAdmin = isAdminRole(user?.Role);

  const [category, setCategory] = useState<StudentTrackingCategory>('puc');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('All');
  const [page, setPage] = useState(1);
  const [refreshing, setRefreshing] = useState(false);

  const overviewQuery = useQuery({
    queryKey: studentTrackingApi.queryKeys.overview(),
    queryFn: () => studentTrackingApi.getOverview(),
    enabled: userIsAdmin,
    retry: 1,
  });

  const listQuery = useQuery({
    queryKey: studentTrackingApi.queryKeys.category(category),
    queryFn: () => studentTrackingApi.getCategoryStudents(category),
    enabled: userIsAdmin,
  });

  const allRows = listQuery.data ?? [];

  const statusCounts = useMemo(() => {
    const counts: Record<StatusFilter, number> = {
      All: allRows.length,
      Pending: 0,
      Approved: 0,
      Rejected: 0,
    };
    for (const row of allRows) {
      if (matchesStatus(row.approvalStatus, 'Approved')) counts.Approved += 1;
      else if (matchesStatus(row.approvalStatus, 'Rejected')) counts.Rejected += 1;
      else counts.Pending += 1;
    }
    return counts;
  }, [allRows]);

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allRows.filter((row) => {
      if (!matchesStatus(row.approvalStatus, statusFilter)) return false;
      if (!q) return true;
      return (
        row.studentName.toLowerCase().includes(q) ||
        row.district.toLowerCase().includes(q) ||
        row.remark.toLowerCase().includes(q)
      );
    });
  }, [allRows, search, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredRows.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const startIndex = (safePage - 1) * PAGE_SIZE;
  const pagedRows = filteredRows.slice(startIndex, startIndex + PAGE_SIZE);

  const categoryOptions = useMemo(() => {
    const counts = overviewQuery.data ?? {};
    return STUDENT_TRACKING_CATEGORIES.map((c) => {
      const count = counts[c.key];
      const countSuffix = typeof count === 'number' ? ` (${count})` : '';
      return {
        label: `${c.label}${countSuffix}`,
        value: c.key,
      };
    });
  }, [overviewQuery.data]);

  const selectedCategoryMeta = STUDENT_TRACKING_CATEGORIES.find((c) => c.key === category);

  const handleCategoryChange = (next: StudentTrackingCategory) => {
    setCategory(next);
    setPage(1);
    setStatusFilter('All');
    setSearch('');
  };

  const handleSearchChange = (text: string) => {
    setSearch(text);
    setPage(1);
  };

  const handleStatusChange = (next: StatusFilter) => {
    setStatusFilter(next);
    setPage(1);
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await Promise.all([listQuery.refetch(), overviewQuery.refetch()]);
    setRefreshing(false);
  };

  const renderStudentCard = ({ item }: { item: TrackedStudentRow }) => {
    const badge = getStatusBadgeColors(item.approvalStatus);
    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.studentName} numberOfLines={2}>
            {item.studentName}
          </Text>
          <View style={[styles.statusBadge, { backgroundColor: badge.bg }]}>
            <Text style={[styles.statusBadgeText, { color: badge.fg }]}>
              {item.approvalStatus}
            </Text>
          </View>
        </View>

        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>District</Text>
          <Text style={styles.detailValue} numberOfLines={1}>
            {item.district}
          </Text>
        </View>

        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Remark</Text>
          <Text style={styles.detailValue} numberOfLines={3}>
            {item.remark}
          </Text>
        </View>
      </View>
    );
  };

  if (!userIsAdmin) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <AppTopBar onBackPress={() => safeGoBack('/pdashboard')} />
        <View style={styles.centerContainer}>
          <Ionicons name="lock-closed-outline" size={48} color={colors.textSecondary} />
          <Text style={styles.errorText}>
            Only Admin accounts can access Student Tracking.
          </Text>
        </View>
        <AppFooter />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <AppTopBar onBackPress={() => safeGoBack('/pdashboard')} />
      <View style={styles.header}>
        <View style={styles.headerRow}>
          <View style={styles.titleIconWell}>
            <Ionicons name="analytics-outline" size={20} color={colors.primary} />
          </View>
          <View style={styles.headerTextContainer}>
            <Text style={styles.headerTitle}>Student Tracking</Text>
            <Text style={styles.headerSubtitle}>
              {selectedCategoryMeta?.group} · {selectedCategoryMeta?.label}
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.controlsSection}>
        <ModalSelectField<StudentTrackingCategory>
          label="Category"
          value={category}
          options={categoryOptions}
          onChange={handleCategoryChange}
          modalTitle="Select Application Category"
          required
        />

        <View style={styles.searchBox}>
          <Ionicons name="search-outline" size={18} color={colors.textSecondary} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search by name, district, or remark..."
            placeholderTextColor={colors.textSecondary}
            value={search}
            onChangeText={handleSearchChange}
            autoCapitalize="none"
          />
          {search.length > 0 && (
            <TouchableOpacity
              onPress={() => handleSearchChange('')}
              accessibilityRole="button"
              accessibilityLabel="Clear search"
            >
              <Ionicons name="close-circle" size={18} color={colors.textSecondary} />
            </TouchableOpacity>
          )}
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterRow}
        >
          {STATUS_FILTERS.map((f) => {
            const active = statusFilter === f;
            return (
              <TouchableOpacity
                key={f}
                style={[styles.filterChip, active && styles.filterChipActive]}
                onPress={() => handleStatusChange(f)}
                activeOpacity={0.75}
              >
                <Text style={[styles.filterChipText, active && styles.filterChipTextActive]}>
                  {f} ({statusCounts[f]})
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {!listQuery.isLoading && !listQuery.isError && (
          <Text style={styles.summaryText}>
            {filteredRows.length === 0
              ? 'Showing 0 students'
              : `Showing ${startIndex + 1} to ${Math.min(startIndex + PAGE_SIZE, filteredRows.length)} of ${filteredRows.length} students`}
          </Text>
        )}
      </View>

      {listQuery.isLoading ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.loadingText}>Loading students...</Text>
        </View>
      ) : listQuery.isError ? (
        <View style={styles.centerContainer}>
          <Ionicons name="alert-circle-outline" size={48} color={colors.error} />
          <Text style={styles.errorText}>
            {listQuery.error?.message || 'Failed to load student tracking data'}
          </Text>
          <TouchableOpacity style={styles.retryBtn} onPress={handleRefresh}>
            <Text style={styles.retryBtnText}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={pagedRows}
          keyExtractor={(item) => item.id}
          renderItem={renderStudentCard}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Ionicons name="document-text-outline" size={48} color={colors.textSecondary} />
              <Text style={styles.emptyText}>No matching students found</Text>
            </View>
          }
          ListFooterComponentStyle={styles.listFooter}
          ListFooterComponent={
            <>
              {totalPages > 1 && (
                <View style={styles.paginationRow}>
                  <TouchableOpacity
                    style={[styles.pageBtn, safePage <= 1 && styles.pageBtnDisabled]}
                    onPress={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={safePage <= 1}
                  >
                    <Text style={styles.pageBtnText}>Previous</Text>
                  </TouchableOpacity>
                  <Text style={styles.pageIndicator}>
                    Page {safePage} of {totalPages}
                  </Text>
                  <TouchableOpacity
                    style={[styles.pageBtn, safePage >= totalPages && styles.pageBtnDisabled]}
                    onPress={() => setPage((p) => Math.min(totalPages, p + 1))}
                    disabled={safePage >= totalPages}
                  >
                    <Text style={styles.pageBtnText}>Next</Text>
                  </TouchableOpacity>
                </View>
              )}
              <AppFooter />
            </>
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create(
  withInterFontStyles({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.card,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  titleIconWell: {
    width: 36,
    height: 36,
    borderRadius: radius.sm,
    backgroundColor: colors.primary + '14',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTextContainer: {
    flex: 1,
  },
  headerTitle: {
    fontSize: platform.normalize.fontSize.h2,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  headerSubtitle: {
    fontSize: platform.normalize.fontSize.caption,
    color: colors.textSecondary,
    marginTop: 2,
  },
  controlsSection: {
    backgroundColor: colors.card,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: platform.input.borderRadius,
    paddingHorizontal: spacing.sm,
    height: platform.input.height,
    gap: spacing.xs,
  },
  searchInput: {
    flex: 1,
    fontSize: platform.normalize.fontSize.body,
    color: colors.textPrimary,
    paddingVertical: spacing.xs,
  },
  filterRow: {
    flexDirection: 'row',
    gap: spacing.xs,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xs,
  },
  filterChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
  },
  filterChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  filterChipText: {
    fontSize: platform.normalize.fontSize.caption,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  filterChipTextActive: {
    color: colors.card,
  },
  summaryText: {
    marginTop: spacing.xs,
    fontSize: platform.normalize.fontSize.caption,
    color: colors.textSecondary,
  },
  listContent: {
    flexGrow: 1,
    padding: spacing.md,
    paddingBottom: 0,
  },
  listFooter: {
    marginTop: 'auto',
    marginHorizontal: -spacing.md,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
    ...(platform.elevation.card as any),
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  studentName: {
    flex: 1,
    fontSize: platform.normalize.fontSize.body,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  statusBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radius.sm,
  },
  statusBadgeText: {
    fontSize: platform.normalize.fontSize.caption,
    fontWeight: '600',
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.md,
    paddingVertical: 2,
  },
  detailLabel: {
    fontSize: platform.normalize.fontSize.caption,
    color: colors.textSecondary,
    minWidth: 64,
  },
  detailValue: {
    flex: 1,
    fontSize: platform.normalize.fontSize.caption,
    color: colors.textPrimary,
    textAlign: 'right',
  },
  paginationRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: spacing.sm,
    paddingBottom: spacing.md,
  },
  pageBtn: {
    minHeight: platform.button.sm.minHeight,
    paddingHorizontal: platform.button.sm.paddingHorizontal,
    paddingVertical: 0,
    borderRadius: platform.button.sm.borderRadius,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  pageBtnDisabled: {
    backgroundColor: colors.disabled,
    ...platform.button.disabledFlat,
  },
  pageBtnText: {
    color: colors.card,
    fontSize: platform.button.sm.fontSize,
    lineHeight: platform.button.sm.lineHeight,
    fontWeight: platform.button.sm.fontWeight,
  },
  pageIndicator: {
    fontSize: platform.normalize.fontSize.caption,
    color: colors.textSecondary,
    fontWeight: '600',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
  },
  loadingText: {
    marginTop: spacing.sm,
    fontSize: platform.normalize.fontSize.body,
    color: colors.textSecondary,
  },
  errorText: {
    marginTop: spacing.md,
    fontSize: platform.normalize.fontSize.body,
    color: colors.error,
    textAlign: 'center',
  },
  retryBtn: {
    marginTop: spacing.lg,
    minHeight: platform.button.sm.minHeight,
    paddingHorizontal: platform.button.sm.paddingHorizontal,
    paddingVertical: 0,
    backgroundColor: colors.primary,
    borderRadius: platform.button.sm.borderRadius,
    alignItems: 'center',
    justifyContent: 'center',
  },
  retryBtnText: {
    color: colors.card,
    fontSize: platform.button.sm.fontSize,
    lineHeight: platform.button.sm.lineHeight,
    fontWeight: platform.button.sm.fontWeight,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xxxl,
  },
  emptyText: {
    marginTop: spacing.md,
    fontSize: platform.normalize.fontSize.body,
    color: colors.textSecondary,
  },
}));
