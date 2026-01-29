/**
 * Exams Screen
 * Exam Management System with library, filters, and analytics
 */

import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  FlatList,
  Alert,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useEducationTheme } from '@/contexts/ScopedThemeProviders';
import { teacherEducationApi } from '@/services/api/teacherEducation';
import { ExamCard } from '@/src/education/components/teacher/ExamCard';
import { ExamAnalyticsModal } from '@/src/education/components/teacher/ExamAnalyticsModal';
import type { TeacherExam, ExamStatus } from '@/types/teacher';

type FilterType = 'all' | 'draft' | 'scheduled' | 'active' | 'completed';

export default function ExamsScreen() {
  const { tokens } = useEducationTheme();
  const [exams, setExams] = useState<TeacherExam[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<FilterType>('all');
  const [selectedExam, setSelectedExam] = useState<TeacherExam | null>(null);
  const [analyticsModalVisible, setAnalyticsModalVisible] = useState(false);

  useEffect(() => {
    loadExams();
  }, []);

  const loadExams = async () => {
    try {
      setLoading(true);
      const data = await teacherEducationApi.getTeacherExams();
      setExams(data);
    } catch (error) {
      console.error('Error loading exams:', error);
      Alert.alert('Error', 'Failed to load exams');
    } finally {
      setLoading(false);
    }
  };

  const filteredExams = useMemo(() => {
    if (filter === 'all') return exams;
    return exams.filter((exam) => exam.status === filter);
  }, [exams, filter]);

  const stats = useMemo(() => {
    return {
      total: exams.length,
      draft: exams.filter((e) => e.status === 'draft').length,
      scheduled: exams.filter((e) => e.status === 'scheduled').length,
      active: exams.filter((e) => e.status === 'active').length,
      completed: exams.filter((e) => e.status === 'completed').length,
    };
  }, [exams]);

  const handleExamPress = (exam: TeacherExam) => {
    setSelectedExam(exam);
    // TODO: Navigate to exam detail/edit screen
    Alert.alert('Exam Details', `Opening: ${exam.title}`);
  };

  const handleEdit = (exam: TeacherExam) => {
    Alert.alert('Edit Exam', `Editing: ${exam.title}`);
    // TODO: Navigate to exam edit screen
  };

  const handleDelete = async (exam: TeacherExam) => {
    Alert.alert(
      'Delete Exam',
      `Are you sure you want to delete "${exam.title}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await teacherEducationApi.deleteExam(exam.id);
              await loadExams();
              Alert.alert('Success', 'Exam deleted successfully');
            } catch (error) {
              Alert.alert('Error', 'Failed to delete exam');
            }
          },
        },
      ]
    );
  };

  const handleDuplicate = async (exam: TeacherExam) => {
    try {
      const newId = await teacherEducationApi.duplicateExam(exam.id);
      await loadExams();
      Alert.alert('Success', `Exam duplicated successfully (ID: ${newId})`);
    } catch (error) {
      Alert.alert('Error', 'Failed to duplicate exam');
    }
  };

  const handleViewAnalytics = (exam: TeacherExam) => {
    setSelectedExam(exam);
    setAnalyticsModalVisible(true);
  };

  const handleCreateExam = () => {
    Alert.alert('Create Exam', 'Opening exam creation wizard...');
    // TODO: Navigate to exam creation screen
  };

  const renderFilterButton = (
    filterValue: FilterType,
    label: string,
    count: number,
    icon: string
  ) => {
    const isActive = filter === filterValue;

    return (
      <TouchableOpacity
        style={[
          styles.filterButton,
          {
            backgroundColor: isActive ? tokens.colors.primary : tokens.colors.surface,
          },
        ]}
        onPress={() => setFilter(filterValue)}
      >
        <Ionicons
          name={icon as any}
          size={18}
          color={isActive ? '#fff' : tokens.colors.onSurfaceVariant}
        />
        <Text
          style={[
            styles.filterText,
            { color: isActive ? '#fff' : tokens.colors.onSurface },
          ]}
        >
          {label}
        </Text>
        <View
          style={[
            styles.countBadge,
            {
              backgroundColor: isActive ? 'rgba(255,255,255,0.3)' : `${tokens.colors.primary}20`,
            },
          ]}
        >
          <Text
            style={[
              styles.countText,
              { color: isActive ? '#fff' : tokens.colors.primary },
            ]}
          >
            {count}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  if (loading) {
    return (
      <View style={[styles.centerContainer, { backgroundColor: tokens.colors.background }]}>
        <ActivityIndicator size="large" color={tokens.colors.primary} />
      </View>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: tokens.colors.background }]} edges={['top']}>
      {/* Header */}
      <LinearGradient
        colors={[tokens.colors.primary, tokens.colors.secondary] as any}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <View>
            <Text style={styles.headerTitle}>Exam Management</Text>
            <Text style={styles.headerSubtitle}>
              {exams.length} exam{exams.length !== 1 ? 's' : ''} in library
            </Text>
          </View>

          <TouchableOpacity
            style={styles.createButton}
            onPress={handleCreateExam}
          >
            <Ionicons name="add" size={24} color={tokens.colors.primary} />
          </TouchableOpacity>
        </View>
      </LinearGradient>

      {/* Summary Stats */}
      <View style={styles.summaryContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.summaryContent}>
          <View style={[styles.summaryCard, { backgroundColor: tokens.colors.surface }]}>
            <View style={[styles.summaryIcon, { backgroundColor: '#007AFF20' }]}>
              <Ionicons name="document-text" size={20} color="#007AFF" />
            </View>
            <Text style={[styles.summaryValue, { color: tokens.colors.onSurface }]}>
              {stats.total}
            </Text>
            <Text style={[styles.summaryLabel, { color: tokens.colors.onSurfaceVariant }]}>
              Total Exams
            </Text>
          </View>

          <View style={[styles.summaryCard, { backgroundColor: tokens.colors.surface }]}>
            <View style={[styles.summaryIcon, { backgroundColor: '#34C75920' }]}>
              <Ionicons name="play-circle" size={20} color="#34C759" />
            </View>
            <Text style={[styles.summaryValue, { color: tokens.colors.onSurface }]}>
              {stats.active}
            </Text>
            <Text style={[styles.summaryLabel, { color: tokens.colors.onSurfaceVariant }]}>
              Active
            </Text>
          </View>

          <View style={[styles.summaryCard, { backgroundColor: tokens.colors.surface }]}>
            <View style={[styles.summaryIcon, { backgroundColor: '#FF950020' }]}>
              <Ionicons name="create" size={20} color="#FF9500" />
            </View>
            <Text style={[styles.summaryValue, { color: tokens.colors.onSurface }]}>
              {stats.draft}
            </Text>
            <Text style={[styles.summaryLabel, { color: tokens.colors.onSurfaceVariant }]}>
              Drafts
            </Text>
          </View>

          <View style={[styles.summaryCard, { backgroundColor: tokens.colors.surface }]}>
            <View style={[styles.summaryIcon, { backgroundColor: `${tokens.colors.primary}20` }]}>
              <Ionicons name="calendar" size={20} color={tokens.colors.primary} />
            </View>
            <Text style={[styles.summaryValue, { color: tokens.colors.onSurface }]}>
              {stats.scheduled}
            </Text>
            <Text style={[styles.summaryLabel, { color: tokens.colors.onSurfaceVariant }]}>
              Scheduled
            </Text>
          </View>

          <View style={[styles.summaryCard, { backgroundColor: tokens.colors.surface }]}>
            <View style={[styles.summaryIcon, { backgroundColor: '#8E8E9320' }]}>
              <Ionicons name="checkmark-circle" size={20} color="#8E8E93" />
            </View>
            <Text style={[styles.summaryValue, { color: tokens.colors.onSurface }]}>
              {stats.completed}
            </Text>
            <Text style={[styles.summaryLabel, { color: tokens.colors.onSurfaceVariant }]}>
              Completed
            </Text>
          </View>
        </ScrollView>
      </View>

      {/* Filters */}
      <View style={styles.filtersContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filtersContent}>
          {renderFilterButton('all', 'All', stats.total, 'apps')}
          {renderFilterButton('draft', 'Draft', stats.draft, 'create')}
          {renderFilterButton('scheduled', 'Scheduled', stats.scheduled, 'calendar')}
          {renderFilterButton('active', 'Active', stats.active, 'play-circle')}
          {renderFilterButton('completed', 'Completed', stats.completed, 'checkmark-circle')}
        </ScrollView>
      </View>

      {/* Exam List */}
      {filteredExams.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="document-text-outline" size={64} color={tokens.colors.onSurfaceVariant} />
          <Text style={[styles.emptyTitle, { color: tokens.colors.onSurface }]}>
            No exams found
          </Text>
          <Text style={[styles.emptySubtitle, { color: tokens.colors.onSurfaceVariant }]}>
            {filter === 'all'
              ? 'Create your first exam to get started'
              : `No ${filter} exams available`}
          </Text>
          {filter === 'all' && (
            <TouchableOpacity
              style={[styles.createEmptyButton, { backgroundColor: tokens.colors.primary }]}
              onPress={handleCreateExam}
            >
              <Ionicons name="add" size={20} color="#fff" />
              <Text style={styles.createEmptyText}>Create Exam</Text>
            </TouchableOpacity>
          )}
        </View>
      ) : (
        <FlatList
          data={filteredExams}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <ExamCard
              exam={item}
              onPress={() => handleExamPress(item)}
              onEdit={() => handleEdit(item)}
              onDelete={() => handleDelete(item)}
              onDuplicate={() => handleDuplicate(item)}
              onViewAnalytics={
                item.analytics ? () => handleViewAnalytics(item) : undefined
              }
            />
          )}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      )}

      {/* Analytics Modal */}
      <ExamAnalyticsModal
        visible={analyticsModalVisible}
        exam={selectedExam}
        onClose={() => {
          setAnalyticsModalVisible(false);
          setSelectedExam(null);
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    paddingHorizontal: 16,
    paddingBottom: 20,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.9)',
  },
  createButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 8,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  summaryContainer: {
    marginTop: 16,
  },
  summaryContent: {
    paddingHorizontal: 16,
    gap: 12,
  },
  summaryCard: {
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    minWidth: 100,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.06,
        shadowRadius: 8,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  summaryIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  summaryValue: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 4,
  },
  summaryLabel: {
    fontSize: 12,
  },
  filtersContainer: {
    marginTop: 16,
    marginBottom: 8,
  },
  filtersContent: {
    paddingHorizontal: 16,
    gap: 8,
  },
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    gap: 6,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.06,
        shadowRadius: 4,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  filterText: {
    fontSize: 14,
    fontWeight: '600',
  },
  countBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    minWidth: 24,
    alignItems: 'center',
  },
  countText: {
    fontSize: 12,
    fontWeight: '700',
  },
  listContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 32,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 24,
  },
  createEmptyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 24,
    gap: 8,
  },
  createEmptyText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
});
