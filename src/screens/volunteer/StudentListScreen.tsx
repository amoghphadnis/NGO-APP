import { Ionicons } from '@expo/vector-icons';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { houseVisitApi } from '@/api/forms/houseVisitApi';
import { houseVisitApprovalApis } from '@/api/approval/houseVisitApprovalApi';
import { payanaStudentApi } from '@/api/approval/payanaStudentApi';
import { professionalStudentApi } from '@/api/approval/professionalStudentApi';
import { pucStudentApi } from '@/api/approval/pucStudentApi';
import { semiProfessionalStudentApi } from '@/api/approval/semiProfessionalStudentApi';
import AppFooter from '@/components/common/AppFooter';
import AppTopBar from '@/components/layout/AppTopBar';
import StudentDetailModal from '@/components/student/StudentDetailModal';
import VolunteerStudentRow, { isStudentRejected } from '@/components/volunteer/VolunteerStudentRow';
import { colors } from '@/theme/colors';
import { platform } from '@/theme/platform';
import { spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';
import { radius } from '@/theme/radius';
import {
  StudentListQueryParams,
  StudentListViewModel,
  StudentType,
} from '@/types/studentList';
import { withInterFontStyles } from '@/theme/interFont';

interface StudentListScreenProps {
  studentType: StudentType;
  title: string;
}

type VisitTab = 'pending' | 'revisit' | 'visited';

const SKELETON_KEYS = Array.from({ length: 4 }, (_, i) => `skeleton-${i}`);

function formatIncome(income: number | undefined | null): string {
  if (income === undefined || income === null) return '₹0';
  return `₹${income.toLocaleString()}`;
}

function formatPercentage(percentage: number | undefined | null): string {
  if (percentage === undefined || percentage === null) return '0.0';
  return percentage.toFixed(1);
}

function mapToViewModel(
  student: any,
  studentType: StudentType
): StudentListViewModel {
  return {
    id: student.studentID ?? 0,
    name: student.studentName ?? 'Unknown',
    mobile: student.contactNumber ?? '',
    address: student.address ?? '',
    place: student.place ?? '',
    taluka: student.taluka ?? '',
    pinCode: student.pinCode ?? '',
    district: student.districtName ?? '',
    college: student.collegeName ?? '',
    income: formatIncome(student.familyIncome),
    percentage: formatPercentage(student.securedPercentage),
    isVisited: Boolean(student.isVisited),
    houseVisitLink: student.houseVisitLink ?? '',
    approveStatus: student.approveStatus ?? '',
    remark: student.remark ?? '',
    studentType,
  };
}

export default function StudentListScreen({ studentType, title }: StudentListScreenProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<VisitTab>('pending');
  const [searchText, setSearchText] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [selectedStudent, setSelectedStudent] = useState<StudentListViewModel | null>(null);
  const [modalVisible, setModalVisible] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(searchText.trim()), 350);
    return () => clearTimeout(timer);
  }, [searchText]);

  const queryParams: StudentListQueryParams = {
    ...(debouncedSearch && { search: debouncedSearch }),
  };

  const {
    data,
    isLoading,
    isFetching,
    error,
    refetch,
  } = useQuery({
    queryKey:
      studentType === 'professional'
        ? professionalStudentApi.queryKeys.list(queryParams)
        : studentType === 'payana'
          ? payanaStudentApi.queryKeys.list(queryParams)
          : studentType === 'semiProfessional'
            ? semiProfessionalStudentApi.queryKeys.list(queryParams)
            : pucStudentApi.queryKeys.list(queryParams),
    queryFn: () => {
      if (studentType === 'professional') {
        return professionalStudentApi.getList(queryParams);
      }
      if (studentType === 'payana') {
        return payanaStudentApi.getList(queryParams);
      }
      if (studentType === 'semiProfessional') {
        return semiProfessionalStudentApi.getList(queryParams);
      }
      return pucStudentApi.getList(queryParams);
    },
    staleTime: 1 * 60 * 1000,
    refetchOnWindowFocus: false,
  });

  const allStudents: StudentListViewModel[] = useMemo(
    () => (data?.students ?? []).map((s) => mapToViewModel(s, studentType)),
    [data?.students, studentType]
  );

  const revisitStudents = useMemo(
    () => allStudents.filter((s) => isStudentRejected(s.approveStatus)),
    [allStudents]
  );
  const pendingStudents = useMemo(
    () => allStudents.filter((s) => !s.isVisited && !isStudentRejected(s.approveStatus)),
    [allStudents]
  );
  const visitedStudents = useMemo(
    () => allStudents.filter((s) => s.isVisited && !isStudentRejected(s.approveStatus)),
    [allStudents]
  );

  const hasRevisits = revisitStudents.length > 0;
  const activeTab: VisitTab = tab === 'revisit' && !hasRevisits ? 'pending' : tab;

  const displayedStudents =
    activeTab === 'pending'
      ? pendingStudents
      : activeTab === 'revisit'
        ? revisitStudents
        : visitedStudents;

  const handleHouseVisit = useCallback(
    async (
      studentId: number,
      type: StudentType,
      studentName: string,
      student?: StudentListViewModel
    ) => {
      const isRevisit = Boolean(student && isStudentRejected(student.approveStatus));
      let houseVisitId = student?.houseVisitId;

      if (isRevisit && !houseVisitId) {
        try {
          const gridRows = await queryClient.fetchQuery({
            queryKey: ['houseVisitApproval', type, 'list'],
            queryFn: () => houseVisitApprovalApis[type].getList(),
            staleTime: 60 * 1000,
          });
          const byId = gridRows.find((r) => r.studentId > 0 && r.studentId === studentId);
          const byName = gridRows.find(
            (r) => r.studentName.trim().toLowerCase() === studentName.trim().toLowerCase()
          );
          houseVisitId = (byId ?? byName)?.id;
        } catch {
          // Non-fatal: fall back to student card fields if grid lookup is unavailable
        }
      }

      const link = houseVisitApi.getLink(studentId, type, studentName, {
        revisit: isRevisit,
        houseVisitId,
        address: student?.address,
        courseInstitution: student?.college,
      });
      router.push(link as any);
    },
    [router, queryClient]
  );

  const handleViewStudent = useCallback((student: StudentListViewModel) => {
    setSelectedStudent(student);
    setModalVisible(true);
  }, []);

  const handleCloseModal = useCallback(() => {
    setModalVisible(false);
    setSelectedStudent(null);
  }, []);

  const handleSearch = () => {
    const trimmed = searchText.trim();
    if (trimmed !== debouncedSearch) {
      setDebouncedSearch(trimmed);
    } else {
      void refetch();
    }
  };

  const renderStudentCard = ({ item }: { item: StudentListViewModel }) => (
    <VolunteerStudentRow
      student={item}
      onHouseVisit={handleHouseVisit}
      onView={handleViewStudent}
    />
  );

  const renderSkeleton = () => (
    <View style={styles.skeletonList}>
      {SKELETON_KEYS.map((key) => (
        <View key={key} style={styles.skeletonCard} />
      ))}
    </View>
  );

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <Ionicons name="people-outline" size={48} color={colors.textSecondary} />
      <Text style={styles.emptyText}>
        {searchText
          ? 'No students found matching your search'
          : activeTab === 'pending'
            ? 'No pending house visits'
            : activeTab === 'revisit'
              ? 'No students requiring revisit'
              : 'No visited students yet'}
      </Text>
      {Boolean(searchText) && (
        <TouchableOpacity
          style={styles.clearFiltersButton}
          onPress={() => {
            setSearchText('');
            setDebouncedSearch('');
          }}
        >
          <Text style={styles.clearFiltersText}>Clear Search</Text>
        </TouchableOpacity>
      )}
    </View>
  );

  const renderError = () => (
    <View style={styles.errorContainer}>
      <Ionicons name="alert-circle-outline" size={48} color={colors.error} />
      <Text style={styles.errorText}>
        {error instanceof Error ? error.message : 'Failed to load students'}
      </Text>
      <TouchableOpacity style={styles.retryButton} onPress={() => refetch()}>
        <Text style={styles.retryButtonText}>Retry</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <AppTopBar />

      <View style={styles.body}>
        <StudentDetailModal
          visible={modalVisible}
          student={selectedStudent}
          onClose={handleCloseModal}
        />

        <Text style={styles.pageHeading}>{title}</Text>

        {/* Search Row */}
        <View style={styles.filterRow}>
          <View style={styles.searchContainer}>
            <Ionicons name="search" size={18} color={colors.textSecondary} style={styles.searchIcon} />
            <TextInput
              style={styles.searchInput}
              value={searchText}
              onChangeText={setSearchText}
              placeholder="Search by student name"
              placeholderTextColor={colors.textSecondary}
              returnKeyType="search"
              onSubmitEditing={handleSearch}
            />
            {searchText.length > 0 && (
              <TouchableOpacity onPress={() => setSearchText('')} style={styles.clearButton}>
                <Ionicons name="close-circle" size={18} color={colors.textSecondary} />
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Pending / Revisit (conditional) / Visited Tabs */}
        <View style={styles.tabRow}>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'pending' && styles.tabActive]}
            onPress={() => setTab('pending')}
            activeOpacity={0.75}
          >
            <Text style={[styles.tabText, activeTab === 'pending' && styles.tabTextActive]}>
              Pending ({pendingStudents.length})
            </Text>
          </TouchableOpacity>

          {hasRevisits && (
            <TouchableOpacity
              style={[
                styles.tab,
                styles.revisitTab,
                activeTab === 'revisit' && styles.revisitTabActive,
              ]}
              onPress={() => setTab('revisit')}
              activeOpacity={0.75}
            >
              <Text
                style={[
                  styles.tabText,
                  styles.revisitTabText,
                  activeTab === 'revisit' && styles.tabTextActive,
                ]}
              >
                Revisit ({revisitStudents.length})
              </Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity
            style={[styles.tab, activeTab === 'visited' && styles.tabActive]}
            onPress={() => setTab('visited')}
            activeOpacity={0.75}
          >
            <Text style={[styles.tabText, activeTab === 'visited' && styles.tabTextActive]}>
              Visited ({visitedStudents.length})
            </Text>
          </TouchableOpacity>
        </View>

        {!isLoading && !error && (
          <Text style={styles.resultsCount}>
            {displayedStudents.length} student{displayedStudents.length !== 1 ? 's' : ''} found
          </Text>
        )}

        <View style={styles.listWrapper}>
          {isLoading ? (
            renderSkeleton()
          ) : error ? (
            renderError()
          ) : (
            <FlatList
              data={displayedStudents}
              renderItem={renderStudentCard}
              keyExtractor={(item, index) => `${item.studentType}-${index}-${item.id}`}
              refreshControl={
                <RefreshControl
                  refreshing={isFetching}
                  onRefresh={() => {
                    void refetch();
                  }}
                  colors={[colors.primary]}
                  tintColor={colors.primary}
                />
              }
              contentContainerStyle={styles.listContent}
              ListFooterComponent={<AppFooter />}
              ListFooterComponentStyle={styles.listFooter}
              ListEmptyComponent={renderEmpty}
              showsVerticalScrollIndicator={false}
            />
          )}
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create(
  withInterFontStyles({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  body: {
    flex: 1,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
  },
  pageHeading: {
    fontSize: typography.h1,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: spacing.md,
  },
  filterRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.sm,
    zIndex: 10,
  },
  searchContainer: {
    flex: 1,
    minWidth: 0,
    overflow: 'hidden',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.sm,
    height: 44,
  },
  searchIcon: {
    marginRight: spacing.xs,
  },
  searchInput: {
    flex: 1,
    minWidth: 0,
    fontSize: typography.body,
    color: colors.textPrimary,
    paddingVertical: 0,
  },
  clearButton: {
    padding: spacing.xs,
  },
  tabRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  tab: {
    flex: 1,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
    alignItems: 'center',
    minHeight: 40,
    justifyContent: 'center',
  },
  tabActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  revisitTab: {
    borderColor: '#FCA5A5',
    backgroundColor: '#FEF2F2',
  },
  revisitTabActive: {
    backgroundColor: '#DC2626',
    borderColor: '#DC2626',
  },
  tabText: {
    fontSize: platform.normalize.fontSize.caption,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  revisitTabText: {
    color: '#B91C1C',
  },
  tabTextActive: {
    color: colors.card,
  },
  resultsCount: {
    fontSize: typography.caption,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
  },
  listWrapper: {
    flex: 1,
  },
  listContent: {
    flexGrow: 1,
    paddingBottom: 0,
  },
  listFooter: {
    marginTop: 'auto',
    marginHorizontal: -spacing.md,
  },
  skeletonList: {
    gap: spacing.sm,
  },
  skeletonCard: {
    height: 140,
    backgroundColor: colors.border,
    borderRadius: radius.md,
    opacity: 0.45,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: spacing.xl * 2,
    gap: spacing.md,
  },
  emptyText: {
    fontSize: typography.h3,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  clearFiltersButton: {
    marginTop: spacing.sm,
    minHeight: platform.button.sm.minHeight,
    paddingHorizontal: platform.button.sm.paddingHorizontal,
    paddingVertical: 0,
    backgroundColor: colors.primary,
    borderRadius: platform.button.sm.borderRadius,
    alignItems: 'center',
    justifyContent: 'center',
  },
  clearFiltersText: {
    color: '#FFFFFF',
    fontSize: platform.button.sm.fontSize,
    lineHeight: platform.button.sm.lineHeight,
    fontWeight: platform.button.sm.fontWeight,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: spacing.xl * 2,
    gap: spacing.md,
  },
  errorText: {
    fontSize: typography.h3,
    color: colors.error,
    textAlign: 'center',
  },
  retryButton: {
    marginTop: spacing.sm,
    minHeight: platform.button.sm.minHeight,
    paddingHorizontal: platform.button.sm.paddingHorizontal,
    paddingVertical: 0,
    backgroundColor: colors.primary,
    borderRadius: platform.button.sm.borderRadius,
    alignItems: 'center',
    justifyContent: 'center',
  },
  retryButtonText: {
    color: '#FFFFFF',
    fontSize: platform.button.sm.fontSize,
    lineHeight: platform.button.sm.lineHeight,
    fontWeight: platform.button.sm.fontWeight,
  },
}));
