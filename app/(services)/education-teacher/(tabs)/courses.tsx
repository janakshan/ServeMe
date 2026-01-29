/**
 * My Courses Screen
 * Course portfolio with management capabilities
 */

import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { useEducationTheme, useScopedThemedStyles } from '@/contexts/ScopedThemeProviders';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CourseCard, CourseDetailModal } from '@/src/education/components/teacher';
import { teacherEducationApi } from '@/services/api/teacherEducation';
import { TeacherCourse } from '@/types/teacher';

export default function CoursesScreen() {
  const theme = useEducationTheme();
  const { tokens, getGradient } = theme;
  const styles = useScopedThemedStyles(createStyles, theme);
  const insets = useSafeAreaInsets();

  const [courses, setCourses] = useState<TeacherCourse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedCourse, setSelectedCourse] = useState<TeacherCourse | null>(null);
  const [filter, setFilter] = useState<'all' | 'published' | 'draft'>('all');

  const headerGradient = getGradient('header');

  useEffect(() => {
    loadCourses();
  }, []);

  const loadCourses = async () => {
    try {
      setIsLoading(true);
      const data = await teacherEducationApi.getMyCourses();
      setCourses(data);
    } catch (error) {
      console.error('Failed to load courses:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const filteredCourses = courses.filter((course) => {
    if (filter === 'published') return course.isPublished;
    if (filter === 'draft') return !course.isPublished;
    return true;
  });

  const publishedCount = courses.filter(c => c.isPublished).length;
  const draftCount = courses.filter(c => !c.isPublished).length;
  const totalRevenue = courses.reduce((sum, c) => sum + c.revenue, 0);
  const totalStudents = courses.reduce((sum, c) => sum + c.enrolledCount, 0);
  const totalPending = courses.reduce((sum, c) => sum + c.pendingEnrollments, 0);

  const renderCourse = ({ item }: { item: TeacherCourse }) => (
    <CourseCard course={item} onPress={setSelectedCourse} />
  );

  const renderHeader = () => (
    <View>
      {/* Portfolio Summary */}
      <View style={styles.summary}>
        <View style={styles.summaryRow}>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryValue}>{courses.length}</Text>
            <Text style={styles.summaryLabel}>Total Courses</Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryItem}>
            <Text style={styles.summaryValue}>{totalStudents}</Text>
            <Text style={styles.summaryLabel}>Total Students</Text>
          </View>
        </View>
        <View style={styles.summaryDivider} />
        <View style={styles.summaryRow}>
          <View style={styles.summaryItem}>
            <Text style={[styles.summaryValue, styles.revenueValue]}>
              Rs {(totalRevenue / 1000).toFixed(1)}k
            </Text>
            <Text style={styles.summaryLabel}>Total Revenue</Text>
          </View>
          {totalPending > 0 && (
            <>
              <View style={styles.summaryDivider} />
              <View style={styles.summaryItem}>
                <Text style={[styles.summaryValue, styles.pendingValue]}>{totalPending}</Text>
                <Text style={styles.summaryLabel}>Pending</Text>
              </View>
            </>
          )}
        </View>
      </View>

      {/* Filter Buttons */}
      <View style={styles.filterBar}>
        <TouchableOpacity
          onPress={() => setFilter('all')}
          style={[styles.filterButton, filter === 'all' && styles.filterButtonActive]}
        >
          <Text style={[styles.filterText, filter === 'all' && styles.filterTextActive]}>
            All ({courses.length})
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => setFilter('published')}
          style={[styles.filterButton, filter === 'published' && styles.filterButtonActive]}
        >
          <Ionicons
            name="checkmark-circle"
            size={16}
            color={filter === 'published' ? tokens.colors.onPrimary : tokens.colors.textSecondary}
          />
          <Text style={[styles.filterText, filter === 'published' && styles.filterTextActive]}>
            Published ({publishedCount})
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => setFilter('draft')}
          style={[styles.filterButton, filter === 'draft' && styles.filterButtonActive]}
        >
          <Ionicons
            name="document"
            size={16}
            color={filter === 'draft' ? tokens.colors.onPrimary : tokens.colors.textSecondary}
          />
          <Text style={[styles.filterText, filter === 'draft' && styles.filterTextActive]}>
            Drafts ({draftCount})
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderEmpty = () => (
    <View style={styles.emptyState}>
      <Ionicons name="school-outline" size={64} color={tokens.colors.textSecondary} />
      <Text style={styles.emptyTitle}>No courses yet</Text>
      <Text style={styles.emptyText}>
        Create your first course to start teaching
      </Text>
      <TouchableOpacity style={styles.createButton}>
        <LinearGradient
          colors={[tokens.colors.primary, '#8E24AA']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.createGradient}
        >
          <Ionicons name="add-circle" size={20} color={tokens.colors.onPrimary} />
          <Text style={styles.createText}>Create Course</Text>
        </LinearGradient>
      </TouchableOpacity>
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
          <Text style={styles.headerTitle}>My Courses</Text>
          <TouchableOpacity
            onPress={loadCourses}
            style={styles.refreshButton}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Ionicons name="refresh" size={22} color={tokens.colors.onPrimary} />
          </TouchableOpacity>
        </View>
      </LinearGradient>

      {/* Course List */}
      <FlatList
        data={filteredCourses}
        renderItem={renderCourse}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={!isLoading ? renderEmpty : null}
        contentContainerStyle={[
          styles.listContent,
          filteredCourses.length === 0 && styles.emptyList,
        ]}
        showsVerticalScrollIndicator={false}
      />

      {/* Course Detail Modal */}
      <CourseDetailModal
        visible={selectedCourse !== null}
        course={selectedCourse}
        onClose={() => setSelectedCourse(null)}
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
    listContent: {
      padding: 20,
    },
    emptyList: {
      flexGrow: 1,
    },
    summary: {
      backgroundColor: tokens.colors.surface,
      borderRadius: 16,
      padding: 20,
      marginBottom: 20,
      borderWidth: 1,
      borderColor: tokens.colors.border,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.08,
      shadowRadius: 8,
      elevation: 3,
    },
    summaryRow: {
      flexDirection: 'row',
    },
    summaryItem: {
      flex: 1,
      alignItems: 'center',
    },
    summaryValue: {
      fontSize: 26,
      fontWeight: '800',
      color: tokens.colors.primary,
      marginBottom: 4,
    },
    revenueValue: {
      color: '#34C759',
    },
    pendingValue: {
      color: '#FF9500',
    },
    summaryLabel: {
      fontSize: 12,
      fontWeight: '600',
      color: tokens.colors.textSecondary,
    },
    summaryDivider: {
      width: 1,
      backgroundColor: tokens.colors.border,
      marginHorizontal: 12,
    },
    filterBar: {
      flexDirection: 'row',
      gap: 8,
      marginBottom: 20,
    },
    filterButton: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
      paddingVertical: 12,
      paddingHorizontal: 16,
      borderRadius: 12,
      backgroundColor: tokens.colors.surface,
      borderWidth: 1,
      borderColor: tokens.colors.border,
    },
    filterButtonActive: {
      backgroundColor: tokens.colors.primary,
      borderColor: tokens.colors.primary,
    },
    filterText: {
      fontSize: 13,
      fontWeight: '700',
      color: tokens.colors.textSecondary,
    },
    filterTextActive: {
      color: tokens.colors.onPrimary,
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
      marginBottom: 24,
    },
    createButton: {
      borderRadius: 12,
      overflow: 'hidden',
    },
    createGradient: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      paddingHorizontal: 24,
      paddingVertical: 14,
    },
    createText: {
      fontSize: 16,
      fontWeight: '700',
      color: tokens.colors.onPrimary,
    },
  });
