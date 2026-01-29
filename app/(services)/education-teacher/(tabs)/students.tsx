/**
 * Students Management Screen
 * Comprehensive student list with search, filters, and bulk actions
 */

import React, { useState, useEffect, useMemo } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Alert } from 'react-native';
import { useEducationTheme, useScopedThemedStyles } from '@/contexts/ScopedThemeProviders';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  StudentListItem,
  SearchBar,
  FilterModal,
  BulkActionBar,
  StudentProfileModal,
  type StudentFilters,
} from '@/src/education/components/teacher';
import { teacherEducationApi } from '@/services/api/teacherEducation';
import { StudentPerformanceCard } from '@/types/teacher';

export default function StudentsScreen() {
  const theme = useEducationTheme();
  const { tokens, getGradient } = theme;
  const styles = useScopedThemedStyles(createStyles, theme);
  const insets = useSafeAreaInsets();

  // State
  const [students, setStudents] = useState<StudentPerformanceCard[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [selectedStudents, setSelectedStudents] = useState<Set<string>>(new Set());
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<StudentPerformanceCard | null>(null);
  const [flaggedStudents, setFlaggedStudents] = useState<Set<string>>(new Set());

  // Filter state
  const [filters, setFilters] = useState<StudentFilters>({
    grade: [],
    trend: [],
    attendance: '',
    completion: '',
    flagged: null,
  });

  const headerGradient = getGradient('header');

  // Load students
  useEffect(() => {
    loadStudents();
  }, []);

  const loadStudents = async () => {
    try {
      setIsLoading(true);
      const data = await teacherEducationApi.getMyStudents();
      setStudents(data);

      // Auto-flag struggling students
      const struggling = new Set(
        data.filter(s => s.gradePercentage < 60).map(s => s.studentId)
      );
      setFlaggedStudents(struggling);
    } catch (error) {
      console.error('Failed to load students:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Filter and search logic
  const filteredStudents = useMemo(() => {
    let result = students;

    // Search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      result = result.filter(student =>
        student.name.toLowerCase().includes(query)
      );
    }

    // Grade filter
    if (filters.grade.length > 0) {
      result = result.filter(student =>
        filters.grade.includes(student.overallGrade)
      );
    }

    // Trend filter
    if (filters.trend.length > 0) {
      result = result.filter(student =>
        filters.trend.includes(student.trend)
      );
    }

    // Attendance filter
    if (filters.attendance) {
      result = result.filter(student => {
        if (filters.attendance === 'excellent') return student.attendance > 90;
        if (filters.attendance === 'good') return student.attendance >= 75 && student.attendance <= 90;
        if (filters.attendance === 'poor') return student.attendance < 75;
        return true;
      });
    }

    // Completion filter
    if (filters.completion) {
      result = result.filter(student => {
        if (filters.completion === 'high') return student.completionRate > 80;
        if (filters.completion === 'medium') return student.completionRate >= 60 && student.completionRate <= 80;
        if (filters.completion === 'low') return student.completionRate < 60;
        return true;
      });
    }

    // Flagged filter
    if (filters.flagged !== null) {
      if (filters.flagged) {
        // Show only struggling students
        result = result.filter(student => flaggedStudents.has(student.studentId));
      } else {
        // Show only top performers
        result = result.filter(student => student.gradePercentage >= 90);
      }
    }

    return result;
  }, [students, searchQuery, filters, flaggedStudents]);

  const hasActiveFilters = useMemo(() => {
    return (
      filters.grade.length > 0 ||
      filters.trend.length > 0 ||
      filters.attendance !== '' ||
      filters.completion !== '' ||
      filters.flagged !== null
    );
  }, [filters]);

  // Handlers
  const handleStudentPress = (student: StudentPerformanceCard) => {
    if (selectedStudents.size > 0) {
      handleStudentLongPress(student);
    } else {
      setSelectedStudent(student);
    }
  };

  const handleStudentLongPress = (student: StudentPerformanceCard) => {
    const newSelected = new Set(selectedStudents);
    if (newSelected.has(student.studentId)) {
      newSelected.delete(student.studentId);
    } else {
      newSelected.add(student.studentId);
    }
    setSelectedStudents(newSelected);
  };

  const handleFlagStudent = (student: StudentPerformanceCard) => {
    const newFlagged = new Set(flaggedStudents);
    if (newFlagged.has(student.studentId)) {
      newFlagged.delete(student.studentId);
      Alert.alert('Student Unflagged', `${student.name} has been unflagged.`);
    } else {
      newFlagged.add(student.studentId);
      Alert.alert('Student Flagged', `${student.name} has been flagged for attention.`);
    }
    setFlaggedStudents(newFlagged);
  };

  const handleMessageStudent = (student: StudentPerformanceCard) => {
    Alert.alert('Send Message', `Send a message to ${student.name}?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Send', onPress: () => console.log('Message:', student.studentId) },
    ]);
  };

  const handleApplyFilters = (newFilters: StudentFilters) => {
    setFilters(newFilters);
  };

  const handleClearFilters = () => {
    setFilters({
      grade: [],
      trend: [],
      attendance: '',
      completion: '',
      flagged: null,
    });
  };

  // Bulk actions
  const handleBulkMessage = () => {
    Alert.alert(
      'Send Message',
      `Send a message to ${selectedStudents.size} students?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Send',
          onPress: () => {
            console.log('Bulk message to:', Array.from(selectedStudents));
            setSelectedStudents(new Set());
          },
        },
      ]
    );
  };

  const handleBulkAnnouncement = () => {
    Alert.alert(
      'Send Announcement',
      `Send an announcement to ${selectedStudents.size} students?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Send',
          onPress: () => {
            console.log('Bulk announcement to:', Array.from(selectedStudents));
            setSelectedStudents(new Set());
          },
        },
      ]
    );
  };

  const handleBulkAssignTask = () => {
    Alert.alert(
      'Assign Task',
      `Assign a task to ${selectedStudents.size} students?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Assign',
          onPress: () => {
            console.log('Bulk assign task to:', Array.from(selectedStudents));
            setSelectedStudents(new Set());
          },
        },
      ]
    );
  };

  const handleBulkExport = () => {
    Alert.alert(
      'Export Data',
      `Export data for ${selectedStudents.size} students?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Export',
          onPress: () => {
            console.log('Export data for:', Array.from(selectedStudents));
            setSelectedStudents(new Set());
          },
        },
      ]
    );
  };

  const renderStudent = ({ item }: { item: StudentPerformanceCard }) => (
    <StudentListItem
      student={item}
      isSelected={selectedStudents.has(item.studentId)}
      onPress={handleStudentPress}
      onLongPress={handleStudentLongPress}
      onFlagPress={handleFlagStudent}
      onMessagePress={handleMessageStudent}
    />
  );

  const renderHeader = () => (
    <View>
      {/* Stats Summary */}
      <View style={styles.summary}>
        <View style={styles.summaryItem}>
          <Text style={styles.summaryValue}>{students.length}</Text>
          <Text style={styles.summaryLabel}>Total Students</Text>
        </View>
        <View style={styles.summaryDivider} />
        <View style={styles.summaryItem}>
          <Text style={styles.summaryValue}>{flaggedStudents.size}</Text>
          <Text style={styles.summaryLabel}>Flagged</Text>
        </View>
        <View style={styles.summaryDivider} />
        <View style={styles.summaryItem}>
          <Text style={styles.summaryValue}>{filteredStudents.length}</Text>
          <Text style={styles.summaryLabel}>Showing</Text>
        </View>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <SearchBar
          value={searchQuery}
          onChangeText={setSearchQuery}
          onFilterPress={() => setShowFilterModal(true)}
          hasActiveFilters={hasActiveFilters}
        />
      </View>
    </View>
  );

  const renderEmpty = () => (
    <View style={styles.emptyState}>
      <Ionicons name="people-outline" size={64} color={tokens.colors.textSecondary} />
      <Text style={styles.emptyTitle}>No students found</Text>
      <Text style={styles.emptyText}>
        {searchQuery || hasActiveFilters
          ? 'Try adjusting your search or filters'
          : 'Students will appear here once enrolled'}
      </Text>
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: tokens.colors.background }]}>
      {/* Header */}
      <LinearGradient
        colors={headerGradient.colors as any}
        start={{ x: headerGradient.direction.x, y: headerGradient.direction.y }}
        end={{ x: 1, y: 1 }}
        style={[styles.header, { paddingTop: insets.top + 12 }]}
      >
        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>My Students</Text>
          {selectedStudents.size === 0 && (
            <TouchableOpacity
              onPress={loadStudents}
              style={styles.refreshButton}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Ionicons name="refresh" size={22} color={tokens.colors.onPrimary} />
            </TouchableOpacity>
          )}
        </View>
      </LinearGradient>

      {/* Student List */}
      <FlatList
        data={filteredStudents}
        renderItem={renderStudent}
        keyExtractor={(item) => item.studentId}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={!isLoading ? renderEmpty : null}
        contentContainerStyle={filteredStudents.length === 0 ? styles.emptyList : undefined}
        showsVerticalScrollIndicator={false}
      />

      {/* Bulk Action Bar */}
      {selectedStudents.size > 0 && (
        <BulkActionBar
          selectedCount={selectedStudents.size}
          onClose={() => setSelectedStudents(new Set())}
          onSendMessage={handleBulkMessage}
          onSendAnnouncement={handleBulkAnnouncement}
          onAssignTask={handleBulkAssignTask}
          onExport={handleBulkExport}
        />
      )}

      {/* Filter Modal */}
      <FilterModal
        visible={showFilterModal}
        filters={filters}
        onClose={() => setShowFilterModal(false)}
        onApply={handleApplyFilters}
        onClear={handleClearFilters}
      />

      {/* Student Profile Modal */}
      <StudentProfileModal
        visible={selectedStudent !== null}
        student={selectedStudent}
        onClose={() => setSelectedStudent(null)}
        onMessage={handleMessageStudent}
        onFlag={handleFlagStudent}
      />
    </View>
  );
}

const createStyles = (tokens: any) =>
  StyleSheet.create({
    container: {
      flex: 1,
    },
    header: {
      paddingBottom: 16,
      paddingHorizontal: 20,
    },
    headerContent: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    headerTitle: {
      fontSize: 28,
      fontWeight: '800',
      color: tokens.colors.onPrimary,
    },
    refreshButton: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: 'rgba(255, 255, 255, 0.2)',
      justifyContent: 'center',
      alignItems: 'center',
    },
    summary: {
      flexDirection: 'row',
      backgroundColor: tokens.colors.surface,
      marginHorizontal: 20,
      marginTop: 16,
      marginBottom: 16,
      borderRadius: 16,
      padding: 20,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.08,
      shadowRadius: 8,
      elevation: 3,
    },
    summaryItem: {
      flex: 1,
      alignItems: 'center',
    },
    summaryValue: {
      fontSize: 28,
      fontWeight: '800',
      color: tokens.colors.primary,
      marginBottom: 4,
    },
    summaryLabel: {
      fontSize: 13,
      fontWeight: '600',
      color: tokens.colors.textSecondary,
    },
    summaryDivider: {
      width: 1,
      backgroundColor: tokens.colors.border,
      marginHorizontal: 12,
    },
    searchContainer: {
      paddingHorizontal: 20,
      marginBottom: 12,
    },
    emptyList: {
      flexGrow: 1,
    },
    emptyState: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      paddingVertical: 60,
      paddingHorizontal: 40,
    },
    emptyTitle: {
      fontSize: 20,
      fontWeight: '700',
      color: tokens.colors.text,
      marginTop: 16,
      marginBottom: 8,
    },
    emptyText: {
      fontSize: 15,
      color: tokens.colors.textSecondary,
      textAlign: 'center',
      lineHeight: 22,
    },
  });
