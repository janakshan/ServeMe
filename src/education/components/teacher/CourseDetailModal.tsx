/**
 * Course Detail Modal Component
 * Comprehensive course management with tabs: Overview, Content, Enrollments, Analytics
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  Image,
  Alert,
  FlatList,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useEducationTheme, useScopedThemedStyles } from '@/contexts/ScopedThemeProviders';
import { LinearGradient } from 'expo-linear-gradient';
import { TeacherCourse, CourseEnrollment, CourseLesson } from '@/types/teacher';
import { teacherEducationApi } from '@/services/api/teacherEducation';

interface CourseDetailModalProps {
  visible: boolean;
  course: TeacherCourse | null;
  onClose: () => void;
}

type Tab = 'overview' | 'content' | 'enrollments' | 'analytics';

export function CourseDetailModal({ visible, course, onClose }: CourseDetailModalProps) {
  const theme = useEducationTheme();
  const { tokens, getGradient } = theme;
  const styles = useScopedThemedStyles(createStyles, theme);

  const [activeTab, setActiveTab] = useState<Tab>('overview');
  const [enrollments, setEnrollments] = useState<CourseEnrollment[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const headerGradient = getGradient('header');

  useEffect(() => {
    if (visible && course) {
      loadEnrollments();
    }
  }, [visible, course]);

  const loadEnrollments = async () => {
    if (!course) return;
    try {
      setIsLoading(true);
      const data = await teacherEducationApi.getCourseEnrollments(course.id);
      setEnrollments(data);
    } catch (error) {
      console.error('Failed to load enrollments:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleApproveEnrollment = async (enrollment: CourseEnrollment) => {
    Alert.alert('Approve Enrollment', `Approve ${enrollment.studentName}?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Approve',
        onPress: async () => {
          await teacherEducationApi.approveEnrollment(enrollment.id);
          loadEnrollments();
        },
      },
    ]);
  };

  const handlePublishToggle = async () => {
    if (!course) return;
    const action = course.isPublished ? 'Unpublish' : 'Publish';
    Alert.alert(`${action} Course`, `${action} "${course.title}"?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: action,
        onPress: async () => {
          await teacherEducationApi.toggleCoursePublish(course.id, !course.isPublished);
          Alert.alert('Success', `Course ${course.isPublished ? 'unpublished' : 'published'} successfully`);
        },
      },
    ]);
  };

  if (!course) return null;

  const pendingEnrollments = enrollments.filter(e => e.status === 'pending');

  const tabs = [
    { id: 'overview' as Tab, label: 'Overview', icon: 'information-circle-outline' },
    { id: 'content' as Tab, label: 'Content', icon: 'list-outline' },
    { id: 'enrollments' as Tab, label: 'Enrollments', icon: 'people-outline', badge: pendingEnrollments.length },
    { id: 'analytics' as Tab, label: 'Analytics', icon: 'stats-chart-outline' },
  ];

  const renderTabButton = (tab: typeof tabs[0]) => {
    const isActive = activeTab === tab.id;
    return (
      <TouchableOpacity
        key={tab.id}
        onPress={() => setActiveTab(tab.id)}
        style={[styles.tabButton, isActive && styles.tabButtonActive]}
      >
        <Ionicons
          name={tab.icon as any}
          size={18}
          color={isActive ? tokens.colors.onPrimary : tokens.colors.textSecondary}
        />
        <Text style={[styles.tabLabel, isActive && styles.tabLabelActive]}>
          {tab.label}
        </Text>
        {tab.badge && tab.badge > 0 && (
          <View style={styles.tabBadge}>
            <Text style={styles.tabBadgeText}>{tab.badge}</Text>
          </View>
        )}
      </TouchableOpacity>
    );
  };

  const renderOverviewTab = () => (
    <ScrollView style={styles.tabContent} showsVerticalScrollIndicator={false}>
      {/* Course Info */}
      <Image source={{ uri: course.thumbnail }} style={styles.modalThumbnail} />

      <View style={styles.section}>
        <Text style={styles.modalTitle}>{course.title}</Text>
        <Text style={styles.description}>{course.description}</Text>

        <View style={styles.metaRow}>
          <View style={styles.metaItem}>
            <Ionicons name="folder" size={16} color={tokens.colors.textSecondary} />
            <Text style={styles.metaText}>{course.category}</Text>
          </View>
          <View style={styles.metaItem}>
            <Ionicons name="school" size={16} color={tokens.colors.textSecondary} />
            <Text style={styles.metaText}>{course.subject}</Text>
          </View>
          <View style={styles.metaItem}>
            <Ionicons name="bar-chart" size={16} color={tokens.colors.textSecondary} />
            <Text style={styles.metaText}>{course.level}</Text>
          </View>
        </View>
      </View>

      {/* Quick Stats */}
      <View style={styles.statsGrid}>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{course.enrolledCount}</Text>
          <Text style={styles.statLabel}>Enrolled</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{course.rating}</Text>
          <Text style={styles.statLabel}>Rating</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>Rs {(course.revenue / 1000).toFixed(1)}k</Text>
          <Text style={styles.statLabel}>Revenue</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{course.analytics.completionRate}%</Text>
          <Text style={styles.statLabel}>Completion</Text>
        </View>
      </View>
    </ScrollView>
  );

  const renderContentTab = () => (
    <ScrollView style={styles.tabContent} showsVerticalScrollIndicator={false}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>
          Course Lessons ({course.lessons.length})
        </Text>

        {course.lessons.map((lesson, index) => (
          <View key={lesson.id} style={styles.lessonCard}>
            <View style={styles.lessonHeader}>
              <View style={styles.lessonIcon}>
                <Ionicons
                  name={
                    lesson.type === 'video' ? 'play-circle' :
                    lesson.type === 'quiz' ? 'help-circle' : 'document-text'
                  }
                  size={20}
                  color={tokens.colors.primary}
                />
              </View>
              <View style={styles.lessonInfo}>
                <Text style={styles.lessonTitle}>{lesson.title}</Text>
                <View style={styles.lessonMeta}>
                  <Text style={styles.lessonMetaText}>{lesson.type}</Text>
                  <Text style={styles.lessonMetaText}>•</Text>
                  <Text style={styles.lessonMetaText}>{lesson.duration}</Text>
                </View>
              </View>
              {!lesson.isPublished && (
                <View style={styles.unpublishedBadge}>
                  <Text style={styles.unpublishedText}>Draft</Text>
                </View>
              )}
            </View>

            <View style={styles.lessonStats}>
              <View style={styles.lessonStat}>
                <Text style={styles.lessonStatLabel}>Completion</Text>
                <View style={styles.miniProgressBar}>
                  <View style={[styles.miniProgressFill, { width: `${lesson.completionRate}%` }]} />
                </View>
                <Text style={styles.lessonStatValue}>{lesson.completionRate}%</Text>
              </View>
              {lesson.averageScore && (
                <View style={styles.lessonStat}>
                  <Text style={styles.lessonStatLabel}>Avg Score</Text>
                  <Text style={styles.lessonStatValue}>{lesson.averageScore}%</Text>
                </View>
              )}
            </View>
          </View>
        ))}
      </View>
    </ScrollView>
  );

  const renderEnrollmentsTab = () => (
    <ScrollView style={styles.tabContent} showsVerticalScrollIndicator={false}>
      <View style={styles.section}>
        {/* Pending Enrollments */}
        {pendingEnrollments.length > 0 && (
          <>
            <Text style={styles.sectionTitle}>
              Pending Approval ({pendingEnrollments.length})
            </Text>
            {pendingEnrollments.map((enrollment) => (
              <View key={enrollment.id} style={styles.enrollmentCard}>
                <Image
                  source={{ uri: enrollment.studentAvatar || 'https://i.pravatar.cc/150?img=1' }}
                  style={styles.enrollmentAvatar}
                />
                <View style={styles.enrollmentInfo}>
                  <Text style={styles.enrollmentName}>{enrollment.studentName}</Text>
                  <Text style={styles.enrollmentDate}>Requested: {enrollment.enrolledAt}</Text>
                </View>
                <TouchableOpacity
                  onPress={() => handleApproveEnrollment(enrollment)}
                  style={styles.approveButton}
                >
                  <Ionicons name="checkmark-circle" size={24} color="#34C759" />
                </TouchableOpacity>
              </View>
            ))}
          </>
        )}

        {/* Active Enrollments */}
        <Text style={styles.sectionTitle}>
          Active Students ({enrollments.filter(e => e.status === 'approved').length})
        </Text>
        {enrollments.filter(e => e.status === 'approved').map((enrollment) => (
          <View key={enrollment.id} style={styles.enrollmentCard}>
            <Image
              source={{ uri: enrollment.studentAvatar || 'https://i.pravatar.cc/150?img=1' }}
              style={styles.enrollmentAvatar}
            />
            <View style={styles.enrollmentInfo}>
              <Text style={styles.enrollmentName}>{enrollment.studentName}</Text>
              <View style={styles.enrollmentProgress}>
                <View style={styles.progressBarSmall}>
                  <View style={[styles.progressFillSmall, { width: `${enrollment.progress}%` }]} />
                </View>
                <Text style={styles.enrollmentProgressText}>{enrollment.progress}%</Text>
              </View>
              <Text style={styles.enrollmentMeta}>
                {enrollment.completedLessons}/{enrollment.totalLessons} lessons • {enrollment.lastAccessed}
              </Text>
            </View>
          </View>
        ))}
      </View>
    </ScrollView>
  );

  const renderAnalyticsTab = () => (
    <ScrollView style={styles.tabContent} showsVerticalScrollIndicator={false}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Performance Metrics</Text>

        <View style={styles.analyticsCard}>
          <View style={styles.analyticsRow}>
            <Text style={styles.analyticsLabel}>Completion Rate</Text>
            <Text style={styles.analyticsValue}>{course.analytics.completionRate}%</Text>
          </View>
          <View style={styles.analyticsRow}>
            <Text style={styles.analyticsLabel}>Average Progress</Text>
            <Text style={styles.analyticsValue}>{course.analytics.averageProgress}%</Text>
          </View>
          <View style={styles.analyticsRow}>
            <Text style={styles.analyticsLabel}>Student Engagement</Text>
            <Text style={styles.analyticsValue}>{course.analytics.studentEngagement}%</Text>
          </View>
          <View style={styles.analyticsRow}>
            <Text style={styles.analyticsLabel}>Avg Time/Lesson</Text>
            <Text style={styles.analyticsValue}>{course.analytics.averageTimePerLesson} min</Text>
          </View>
        </View>

        {course.analytics.dropoutPoints.length > 0 && (
          <>
            <Text style={styles.sectionTitle}>Dropout Points</Text>
            {course.analytics.dropoutPoints.map((point) => (
              <View key={point.lessonId} style={styles.dropoutCard}>
                <Ionicons name="warning" size={20} color="#FF3B30" />
                <View style={styles.dropoutInfo}>
                  <Text style={styles.dropoutTitle}>{point.lessonTitle}</Text>
                  <Text style={styles.dropoutRate}>{point.dropoutRate}% dropout rate</Text>
                </View>
              </View>
            ))}
          </>
        )}
      </View>
    </ScrollView>
  );

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <SafeAreaView style={[styles.container, { backgroundColor: tokens.colors.background }]}>
        {/* Header */}
        <LinearGradient
          colors={headerGradient.colors as any}
          start={{ x: headerGradient.direction.x, y: headerGradient.direction.y }}
          end={{ x: 1, y: 1 }}
          style={styles.header}
        >
          <TouchableOpacity onPress={onClose} style={styles.headerButton}>
            <Ionicons name="close" size={24} color={tokens.colors.onPrimary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Course Details</Text>
          <TouchableOpacity onPress={handlePublishToggle} style={styles.headerButton}>
            <Ionicons
              name={course.isPublished ? "eye-off" : "eye"}
              size={24}
              color={tokens.colors.onPrimary}
            />
          </TouchableOpacity>
        </LinearGradient>

        {/* Tabs */}
        <View style={styles.tabBar}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {tabs.map(renderTabButton)}
          </ScrollView>
        </View>

        {/* Tab Content */}
        {activeTab === 'overview' && renderOverviewTab()}
        {activeTab === 'content' && renderContentTab()}
        {activeTab === 'enrollments' && renderEnrollmentsTab()}
        {activeTab === 'analytics' && renderAnalyticsTab()}
      </SafeAreaView>
    </Modal>
  );
}

const createStyles = (tokens: any) =>
  StyleSheet.create({
    container: {
      flex: 1,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 20,
      paddingVertical: 16,
    },
    headerButton: {
      width: 40,
    },
    headerTitle: {
      fontSize: 18,
      fontWeight: '700',
      color: tokens.colors.onPrimary,
    },
    tabBar: {
      borderBottomWidth: 1,
      borderBottomColor: tokens.colors.border,
      backgroundColor: tokens.colors.surface,
    },
    tabButton: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      paddingHorizontal: 16,
      paddingVertical: 12,
      borderBottomWidth: 2,
      borderBottomColor: 'transparent',
    },
    tabButtonActive: {
      borderBottomColor: tokens.colors.primary,
      backgroundColor: `${tokens.colors.primary}10`,
    },
    tabLabel: {
      fontSize: 14,
      fontWeight: '600',
      color: tokens.colors.textSecondary,
    },
    tabLabelActive: {
      color: tokens.colors.primary,
    },
    tabBadge: {
      backgroundColor: '#FF3B30',
      borderRadius: 10,
      paddingHorizontal: 6,
      paddingVertical: 2,
      minWidth: 20,
      alignItems: 'center',
    },
    tabBadgeText: {
      fontSize: 11,
      fontWeight: '700',
      color: '#FFF',
    },
    tabContent: {
      flex: 1,
    },
    modalThumbnail: {
      width: '100%',
      height: 200,
      backgroundColor: tokens.colors.surfaceVariant,
    },
    section: {
      padding: 20,
    },
    modalTitle: {
      fontSize: 22,
      fontWeight: '800',
      color: tokens.colors.text,
      marginBottom: 8,
    },
    description: {
      fontSize: 15,
      color: tokens.colors.textSecondary,
      lineHeight: 22,
      marginBottom: 16,
    },
    metaRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 12,
    },
    metaItem: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },
    metaText: {
      fontSize: 13,
      color: tokens.colors.textSecondary,
      fontWeight: '500',
    },
    statsGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      padding: 12,
      gap: 12,
    },
    statCard: {
      width: '47%',
      backgroundColor: tokens.colors.surface,
      borderRadius: 12,
      padding: 16,
      alignItems: 'center',
      borderWidth: 1,
      borderColor: tokens.colors.border,
    },
    statValue: {
      fontSize: 24,
      fontWeight: '800',
      color: tokens.colors.primary,
      marginBottom: 4,
    },
    statLabel: {
      fontSize: 13,
      fontWeight: '600',
      color: tokens.colors.textSecondary,
    },
    sectionTitle: {
      fontSize: 18,
      fontWeight: '700',
      color: tokens.colors.text,
      marginBottom: 12,
      marginTop: 8,
    },
    lessonCard: {
      backgroundColor: tokens.colors.surface,
      borderRadius: 12,
      padding: 16,
      marginBottom: 12,
      borderWidth: 1,
      borderColor: tokens.colors.border,
    },
    lessonHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 12,
    },
    lessonIcon: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: `${tokens.colors.primary}15`,
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: 12,
    },
    lessonInfo: {
      flex: 1,
    },
    lessonTitle: {
      fontSize: 15,
      fontWeight: '700',
      color: tokens.colors.text,
      marginBottom: 4,
    },
    lessonMeta: {
      flexDirection: 'row',
      gap: 6,
    },
    lessonMetaText: {
      fontSize: 12,
      color: tokens.colors.textSecondary,
    },
    unpublishedBadge: {
      backgroundColor: '#FF3B30',
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 8,
    },
    unpublishedText: {
      fontSize: 11,
      fontWeight: '700',
      color: '#FFF',
    },
    lessonStats: {
      flexDirection: 'row',
      gap: 20,
    },
    lessonStat: {
      flex: 1,
    },
    lessonStatLabel: {
      fontSize: 11,
      color: tokens.colors.textSecondary,
      marginBottom: 4,
    },
    miniProgressBar: {
      height: 4,
      backgroundColor: tokens.colors.surfaceVariant,
      borderRadius: 2,
      overflow: 'hidden',
      marginBottom: 4,
    },
    miniProgressFill: {
      height: '100%',
      backgroundColor: tokens.colors.primary,
    },
    lessonStatValue: {
      fontSize: 13,
      fontWeight: '700',
      color: tokens.colors.primary,
    },
    enrollmentCard: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: 12,
      backgroundColor: tokens.colors.surface,
      borderRadius: 12,
      marginBottom: 12,
      borderWidth: 1,
      borderColor: tokens.colors.border,
    },
    enrollmentAvatar: {
      width: 50,
      height: 50,
      borderRadius: 25,
      marginRight: 12,
    },
    enrollmentInfo: {
      flex: 1,
    },
    enrollmentName: {
      fontSize: 15,
      fontWeight: '700',
      color: tokens.colors.text,
      marginBottom: 4,
    },
    enrollmentDate: {
      fontSize: 12,
      color: tokens.colors.textSecondary,
    },
    enrollmentProgress: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      marginBottom: 4,
    },
    progressBarSmall: {
      flex: 1,
      height: 6,
      backgroundColor: tokens.colors.surfaceVariant,
      borderRadius: 3,
      overflow: 'hidden',
    },
    progressFillSmall: {
      height: '100%',
      backgroundColor: tokens.colors.primary,
    },
    enrollmentProgressText: {
      fontSize: 12,
      fontWeight: '700',
      color: tokens.colors.primary,
      width: 40,
    },
    enrollmentMeta: {
      fontSize: 11,
      color: tokens.colors.textSecondary,
    },
    approveButton: {
      marginLeft: 8,
    },
    analyticsCard: {
      backgroundColor: tokens.colors.surface,
      borderRadius: 12,
      padding: 16,
      marginBottom: 16,
      borderWidth: 1,
      borderColor: tokens.colors.border,
    },
    analyticsRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      paddingVertical: 12,
      borderBottomWidth: 1,
      borderBottomColor: tokens.colors.border,
    },
    analyticsLabel: {
      fontSize: 15,
      color: tokens.colors.text,
    },
    analyticsValue: {
      fontSize: 15,
      fontWeight: '700',
      color: tokens.colors.primary,
    },
    dropoutCard: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      padding: 12,
      backgroundColor: '#FFF3F3',
      borderRadius: 12,
      marginBottom: 12,
      borderWidth: 1,
      borderColor: '#FFD0D0',
    },
    dropoutInfo: {
      flex: 1,
    },
    dropoutTitle: {
      fontSize: 14,
      fontWeight: '700',
      color: '#FF3B30',
      marginBottom: 2,
    },
    dropoutRate: {
      fontSize: 13,
      color: '#D32F2F',
    },
  });
