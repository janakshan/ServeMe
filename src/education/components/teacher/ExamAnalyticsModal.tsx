/**
 * Exam Analytics Modal Component
 * Displays comprehensive exam analytics and statistics
 */

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ScrollView,
  Platform,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useEducationTheme } from '@/contexts/ScopedThemeProviders';
import type { TeacherExam, ExamAnalytics } from '@/types/teacher';

interface ExamAnalyticsModalProps {
  visible: boolean;
  exam: TeacherExam | null;
  onClose: () => void;
}

const { width } = Dimensions.get('window');

export function ExamAnalyticsModal({ visible, exam, onClose }: ExamAnalyticsModalProps) {
  const { tokens } = useEducationTheme();

  if (!exam || !exam.analytics) return null;

  const analytics = exam.analytics;
  const submissionRate = Math.round((analytics.totalSubmitted / analytics.totalAssigned) * 100);
  const gradingRate = analytics.totalSubmitted > 0
    ? Math.round((analytics.totalGraded / analytics.totalSubmitted) * 100)
    : 0;

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <SafeAreaView style={[styles.container, { backgroundColor: tokens.colors.background }]} edges={['top']}>
        {/* Header */}
        <LinearGradient
          colors={[tokens.colors.primary, tokens.colors.secondary] as any}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.header}
        >
          <View style={styles.headerContent}>
            <View style={styles.headerLeft}>
              <TouchableOpacity
                onPress={onClose}
                style={styles.closeButton}
              >
                <Ionicons name="close" size={24} color="#fff" />
              </TouchableOpacity>
              <View style={styles.headerTextContainer}>
                <Text style={styles.headerTitle}>Exam Analytics</Text>
                <Text style={styles.headerSubtitle} numberOfLines={1}>
                  {exam.title}
                </Text>
              </View>
            </View>
          </View>
        </LinearGradient>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {/* Overview Stats */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: tokens.colors.onSurface }]}>
              Overview
            </Text>

            <View style={styles.overviewGrid}>
              <View style={[styles.overviewCard, { backgroundColor: tokens.colors.surface }]}>
                <View style={[styles.iconCircle, { backgroundColor: `${tokens.colors.primary}20` }]}>
                  <Ionicons name="people" size={20} color={tokens.colors.primary} />
                </View>
                <Text style={[styles.overviewValue, { color: tokens.colors.onSurface }]}>
                  {analytics.totalAssigned}
                </Text>
                <Text style={[styles.overviewLabel, { color: tokens.colors.onSurfaceVariant }]}>
                  Assigned
                </Text>
              </View>

              <View style={[styles.overviewCard, { backgroundColor: tokens.colors.surface }]}>
                <View style={[styles.iconCircle, { backgroundColor: '#007AFF20' }]}>
                  <Ionicons name="checkmark-done" size={20} color="#007AFF" />
                </View>
                <Text style={[styles.overviewValue, { color: tokens.colors.onSurface }]}>
                  {analytics.totalSubmitted}
                </Text>
                <Text style={[styles.overviewLabel, { color: tokens.colors.onSurfaceVariant }]}>
                  Submitted
                </Text>
                <View
                  style={[
                    styles.progressBar,
                    { backgroundColor: '#007AFF20' },
                  ]}
                >
                  <View
                    style={[
                      styles.progressFill,
                      { backgroundColor: '#007AFF', width: `${submissionRate}%` },
                    ]}
                  />
                </View>
                <Text style={[styles.percentText, { color: '#007AFF' }]}>
                  {submissionRate}%
                </Text>
              </View>

              <View style={[styles.overviewCard, { backgroundColor: tokens.colors.surface }]}>
                <View style={[styles.iconCircle, { backgroundColor: '#34C75920' }]}>
                  <Ionicons name="checkmark-circle" size={20} color="#34C759" />
                </View>
                <Text style={[styles.overviewValue, { color: tokens.colors.onSurface }]}>
                  {analytics.totalGraded}
                </Text>
                <Text style={[styles.overviewLabel, { color: tokens.colors.onSurfaceVariant }]}>
                  Graded
                </Text>
                <View
                  style={[
                    styles.progressBar,
                    { backgroundColor: '#34C75920' },
                  ]}
                >
                  <View
                    style={[
                      styles.progressFill,
                      { backgroundColor: '#34C759', width: `${gradingRate}%` },
                    ]}
                  />
                </View>
                <Text style={[styles.percentText, { color: '#34C759' }]}>
                  {gradingRate}%
                </Text>
              </View>
            </View>
          </View>

          {/* Score Statistics */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: tokens.colors.onSurface }]}>
              Score Statistics
            </Text>

            <View style={[styles.statsCard, { backgroundColor: tokens.colors.surface }]}>
              <View style={styles.statRow}>
                <View style={styles.statItem}>
                  <Ionicons name="trending-up" size={20} color="#34C759" />
                  <Text style={[styles.statLabel, { color: tokens.colors.onSurfaceVariant }]}>
                    Average Score
                  </Text>
                  <Text style={[styles.statValue, { color: tokens.colors.onSurface }]}>
                    {analytics.averageScore.toFixed(1)} / {exam.totalMarks}
                  </Text>
                  <Text style={[styles.statPercent, { color: '#34C759' }]}>
                    {Math.round((analytics.averageScore / exam.totalMarks) * 100)}%
                  </Text>
                </View>

                <View style={styles.divider} />

                <View style={styles.statItem}>
                  <Ionicons name="trophy" size={20} color="#FFD700" />
                  <Text style={[styles.statLabel, { color: tokens.colors.onSurfaceVariant }]}>
                    Highest Score
                  </Text>
                  <Text style={[styles.statValue, { color: tokens.colors.onSurface }]}>
                    {analytics.highestScore} / {exam.totalMarks}
                  </Text>
                  <Text style={[styles.statPercent, { color: '#FFD700' }]}>
                    {Math.round((analytics.highestScore / exam.totalMarks) * 100)}%
                  </Text>
                </View>

                <View style={styles.divider} />

                <View style={styles.statItem}>
                  <Ionicons name="arrow-down" size={20} color="#FF3B30" />
                  <Text style={[styles.statLabel, { color: tokens.colors.onSurfaceVariant }]}>
                    Lowest Score
                  </Text>
                  <Text style={[styles.statValue, { color: tokens.colors.onSurface }]}>
                    {analytics.lowestScore} / {exam.totalMarks}
                  </Text>
                  <Text style={[styles.statPercent, { color: '#FF3B30' }]}>
                    {Math.round((analytics.lowestScore / exam.totalMarks) * 100)}%
                  </Text>
                </View>
              </View>

              <View style={[styles.passRateContainer, { backgroundColor: `${tokens.colors.primary}10` }]}>
                <Ionicons name="school" size={20} color={tokens.colors.primary} />
                <Text style={[styles.passRateLabel, { color: tokens.colors.onSurfaceVariant }]}>
                  Pass Rate
                </Text>
                <Text style={[styles.passRateValue, { color: tokens.colors.primary }]}>
                  {analytics.passRate}%
                </Text>
              </View>
            </View>
          </View>

          {/* Score Distribution */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: tokens.colors.onSurface }]}>
              Score Distribution
            </Text>

            <View style={[styles.distributionCard, { backgroundColor: tokens.colors.surface }]}>
              {analytics.scoreDistribution.map((dist, index) => {
                const maxCount = Math.max(...analytics.scoreDistribution.map(d => d.count));
                const barWidth = (dist.count / maxCount) * 100;

                return (
                  <View key={index} style={styles.distributionRow}>
                    <Text style={[styles.rangeLabel, { color: tokens.colors.onSurfaceVariant }]}>
                      {dist.range}
                    </Text>
                    <View style={styles.barContainer}>
                      <View
                        style={[
                          styles.bar,
                          {
                            backgroundColor: tokens.colors.primary,
                            width: `${barWidth}%`,
                          },
                        ]}
                      />
                    </View>
                    <Text style={[styles.countLabel, { color: tokens.colors.onSurface }]}>
                      {dist.count}
                    </Text>
                  </View>
                );
              })}
            </View>
          </View>

          {/* Question Analytics */}
          {analytics.questionAnalytics.length > 0 && (
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: tokens.colors.onSurface }]}>
                Question Performance
              </Text>

              {analytics.questionAnalytics.map((qa, index) => {
                const question = exam.questions.find(q => q.id === qa.questionId);
                if (!question) return null;

                const successRate = Math.round((qa.correctAttempts / qa.totalAttempts) * 100);
                const avgTime = Math.round(qa.averageTimeSpent / 60); // Convert to minutes

                return (
                  <View
                    key={qa.questionId}
                    style={[styles.questionCard, { backgroundColor: tokens.colors.surface }]}
                  >
                    <View style={styles.questionHeader}>
                      <Text style={[styles.questionNumber, { color: tokens.colors.primary }]}>
                        Q{index + 1}
                      </Text>
                      <View
                        style={[
                          styles.difficultyBadge,
                          {
                            backgroundColor:
                              question.difficulty === 'easy'
                                ? '#34C75920'
                                : question.difficulty === 'medium'
                                ? '#FF950020'
                                : '#FF3B3020',
                          },
                        ]}
                      >
                        <Text
                          style={[
                            styles.difficultyText,
                            {
                              color:
                                question.difficulty === 'easy'
                                  ? '#34C759'
                                  : question.difficulty === 'medium'
                                  ? '#FF9500'
                                  : '#FF3B30',
                            },
                          ]}
                        >
                          {question.difficulty.toUpperCase()}
                        </Text>
                      </View>
                    </View>

                    <Text
                      style={[styles.questionText, { color: tokens.colors.onSurface }]}
                      numberOfLines={2}
                    >
                      {question.question}
                    </Text>

                    <View style={styles.questionStats}>
                      <View style={styles.questionStatItem}>
                        <Ionicons name="people-outline" size={16} color={tokens.colors.onSurfaceVariant} />
                        <Text style={[styles.questionStatText, { color: tokens.colors.onSurfaceVariant }]}>
                          {qa.totalAttempts} attempts
                        </Text>
                      </View>

                      <View style={styles.questionStatItem}>
                        <Ionicons name="checkmark-circle-outline" size={16} color="#34C759" />
                        <Text style={[styles.questionStatText, { color: '#34C759' }]}>
                          {successRate}% correct
                        </Text>
                      </View>

                      <View style={styles.questionStatItem}>
                        <Ionicons name="time-outline" size={16} color={tokens.colors.onSurfaceVariant} />
                        <Text style={[styles.questionStatText, { color: tokens.colors.onSurfaceVariant }]}>
                          ~{avgTime} min
                        </Text>
                      </View>
                    </View>

                    <View
                      style={[
                        styles.progressBar,
                        { backgroundColor: '#34C75920', marginTop: 8 },
                      ]}
                    >
                      <View
                        style={[
                          styles.progressFill,
                          { backgroundColor: '#34C759', width: `${successRate}%` },
                        ]}
                      />
                    </View>
                  </View>
                );
              })}
            </View>
          )}

          {/* Time Statistics */}
          <View style={[styles.section, { marginBottom: 32 }]}>
            <Text style={[styles.sectionTitle, { color: tokens.colors.onSurface }]}>
              Time Analysis
            </Text>

            <View style={[styles.timeCard, { backgroundColor: tokens.colors.surface }]}>
              <View style={styles.timeItem}>
                <Ionicons name="timer" size={24} color={tokens.colors.primary} />
                <Text style={[styles.timeLabel, { color: tokens.colors.onSurfaceVariant }]}>
                  Average Time Spent
                </Text>
                <Text style={[styles.timeValue, { color: tokens.colors.onSurface }]}>
                  {Math.round(analytics.averageTimeSpent)} minutes
                </Text>
                <Text style={[styles.timeNote, { color: tokens.colors.onSurfaceVariant }]}>
                  Allocated: {exam.duration} minutes
                </Text>
              </View>
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  closeButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTextContainer: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 2,
  },
  headerSubtitle: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.9)',
  },
  content: {
    flex: 1,
    paddingHorizontal: 16,
  },
  section: {
    marginTop: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 12,
  },
  overviewGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  overviewCard: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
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
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  overviewValue: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 4,
  },
  overviewLabel: {
    fontSize: 12,
    marginBottom: 8,
  },
  progressBar: {
    width: '100%',
    height: 4,
    borderRadius: 2,
    overflow: 'hidden',
    marginTop: 4,
  },
  progressFill: {
    height: '100%',
    borderRadius: 2,
  },
  percentText: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 4,
  },
  statsCard: {
    padding: 16,
    borderRadius: 12,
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
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  divider: {
    width: 1,
    backgroundColor: '#00000010',
    marginHorizontal: 8,
  },
  statLabel: {
    fontSize: 11,
    marginTop: 6,
    marginBottom: 4,
    textAlign: 'center',
  },
  statValue: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 2,
  },
  statPercent: {
    fontSize: 14,
    fontWeight: '600',
  },
  passRateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 16,
    padding: 12,
    borderRadius: 8,
  },
  passRateLabel: {
    fontSize: 14,
  },
  passRateValue: {
    fontSize: 20,
    fontWeight: '700',
  },
  distributionCard: {
    padding: 16,
    borderRadius: 12,
    gap: 12,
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
  distributionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  rangeLabel: {
    fontSize: 13,
    fontWeight: '600',
    width: 60,
  },
  barContainer: {
    flex: 1,
    height: 24,
    backgroundColor: '#f0f0f0',
    borderRadius: 4,
    overflow: 'hidden',
  },
  bar: {
    height: '100%',
    borderRadius: 4,
  },
  countLabel: {
    fontSize: 14,
    fontWeight: '700',
    width: 30,
    textAlign: 'right',
  },
  questionCard: {
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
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
  questionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  questionNumber: {
    fontSize: 16,
    fontWeight: '700',
  },
  difficultyBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  difficultyText: {
    fontSize: 10,
    fontWeight: '700',
  },
  questionText: {
    fontSize: 14,
    marginBottom: 12,
    lineHeight: 20,
  },
  questionStats: {
    flexDirection: 'row',
    gap: 16,
    flexWrap: 'wrap',
  },
  questionStatItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  questionStatText: {
    fontSize: 12,
  },
  timeCard: {
    padding: 20,
    borderRadius: 12,
    alignItems: 'center',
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
  timeItem: {
    alignItems: 'center',
  },
  timeLabel: {
    fontSize: 13,
    marginTop: 8,
    marginBottom: 4,
  },
  timeValue: {
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 4,
  },
  timeNote: {
    fontSize: 12,
  },
});
