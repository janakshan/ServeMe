/**
 * Teacher Profile & Portfolio Screen
 * Complete profile management with stats, achievements, and reviews
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  TextInput,
  Alert,
} from 'react-native';
import { useEducationTheme, useScopedThemedStyles } from '@/contexts/ScopedThemeProviders';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { teacherEducationApi } from '@/services/api/teacherEducation';
import { TeacherPublicProfile, TeacherReview, Achievement } from '@/types/teacher';

export default function ProfileScreen() {
  const theme = useEducationTheme();
  const { tokens, getGradient } = theme;
  const styles = useScopedThemedStyles(createStyles, theme);
  const insets = useSafeAreaInsets();

  const [profile, setProfile] = useState<TeacherPublicProfile | null>(null);
  const [reviews, setReviews] = useState<TeacherReview[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');

  const headerGradient = getGradient('header');

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      setIsLoading(true);
      const [profileData, reviewsData] = await Promise.all([
        teacherEducationApi.getTeacherProfile(),
        teacherEducationApi.getTeacherReviews(),
      ]);
      setProfile(profileData);
      setReviews(reviewsData);
    } catch (error) {
      console.error('Failed to load profile:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleReply = async (reviewId: string) => {
    if (!replyText.trim()) return;

    try {
      await teacherEducationApi.replyToReview(reviewId, replyText);
      Alert.alert('Success', 'Reply posted successfully');
      setReplyingTo(null);
      setReplyText('');
      loadProfile(); // Reload to show reply
    } catch (error) {
      Alert.alert('Error', 'Failed to post reply');
    }
  };

  if (!profile) return null;

  const getCategoryColor = (category: Achievement['category']) => {
    switch (category) {
      case 'milestone':
        return '#007AFF';
      case 'excellence':
        return '#FFD60A';
      case 'community':
        return '#34C759';
      case 'special':
        return '#FF9500';
      default:
        return tokens.colors.primary;
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: tokens.colors.background }]}>
      {/* Header */}
      <LinearGradient
        colors={headerGradient.colors as any}
        start={{ x: headerGradient.direction.x, y: headerGradient.direction.y }}
        end={{ x: 1, y: 1 }}
        style={[styles.header, { paddingTop: insets.top + 12 }]}
      >
        <Text style={styles.headerTitle}>My Profile</Text>
        <TouchableOpacity style={styles.editButton}>
          <Ionicons name="create-outline" size={24} color={tokens.colors.onPrimary} />
        </TouchableOpacity>
      </LinearGradient>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Profile Header */}
        <View style={styles.profileHeader}>
          <Image source={{ uri: profile.avatar }} style={styles.avatar} />
          <Text style={styles.name}>{profile.name}</Text>
          {profile.tagline && <Text style={styles.tagline}>{profile.tagline}</Text>}

          <View style={styles.ratingRow}>
            <Ionicons name="star" size={24} color="#FFD60A" />
            <Text style={styles.ratingText}>
              {profile.rating} ({profile.reviewCount} reviews)
            </Text>
          </View>

          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{profile.studentCount}</Text>
              <Text style={styles.statLabel}>Students</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{profile.stats.totalCourses}</Text>
              <Text style={styles.statLabel}>Courses</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{profile.experience}</Text>
              <Text style={styles.statLabel}>Experience</Text>
            </View>
          </View>
        </View>

        {/* Bio */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>About</Text>
          <View style={styles.card}>
            <Text style={styles.bioText}>{profile.bio}</Text>

            <View style={styles.specializations}>
              {profile.specialization.map((spec, index) => (
                <View key={index} style={styles.specBadge}>
                  <Text style={styles.specText}>{spec}</Text>
                </View>
              ))}
            </View>
          </View>
        </View>

        {/* Professional Stats */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Professional Statistics</Text>
          <View style={styles.statsGrid}>
            <View style={styles.statsCard}>
              <Text style={[styles.statsValue, { color: tokens.colors.primary }]}>
                {profile.stats.totalStudentsTaught}
              </Text>
              <Text style={styles.statsLabel}>Students Taught</Text>
            </View>
            <View style={styles.statsCard}>
              <Text style={[styles.statsValue, { color: '#34C759' }]}>
                {profile.stats.successRate}%
              </Text>
              <Text style={styles.statsLabel}>Success Rate</Text>
            </View>
            <View style={styles.statsCard}>
              <Text style={[styles.statsValue, { color: '#FF9500' }]}>
                {profile.stats.completionRate}%
              </Text>
              <Text style={styles.statsLabel}>Completion</Text>
            </View>
            <View style={styles.statsCard}>
              <Text style={[styles.statsValue, { color: '#007AFF' }]}>
                {profile.stats.responseRate}%
              </Text>
              <Text style={styles.statsLabel}>Response Rate</Text>
            </View>
          </View>
        </View>

        {/* Achievements */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Achievements ({profile.achievements.length})</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {profile.achievements.map((achievement) => (
              <View
                key={achievement.id}
                style={[
                  styles.achievementCard,
                  { borderColor: getCategoryColor(achievement.category) },
                ]}
              >
                <View
                  style={[
                    styles.achievementIcon,
                    { backgroundColor: `${getCategoryColor(achievement.category)}20` },
                  ]}
                >
                  <Ionicons
                    name={achievement.icon as any}
                    size={32}
                    color={getCategoryColor(achievement.category)}
                  />
                </View>
                <Text style={styles.achievementTitle} numberOfLines={2}>
                  {achievement.title}
                </Text>
                <Text style={styles.achievementDesc} numberOfLines={2}>
                  {achievement.description}
                </Text>
                <Text style={styles.achievementDate}>{achievement.earnedDate}</Text>
              </View>
            ))}
          </ScrollView>
        </View>

        {/* Qualifications */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Qualifications</Text>
          {profile.qualifications.map((qual, index) => (
            <View key={index} style={styles.qualCard}>
              <View style={styles.qualIcon}>
                <Ionicons name="school" size={24} color={tokens.colors.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.qualDegree}>{qual.degree}</Text>
                <Text style={styles.qualInstitution}>{qual.institution}</Text>
                <Text style={styles.qualYear}>{qual.year} • {qual.field}</Text>
              </View>
            </View>
          ))}
        </View>

        {/* Reviews */}
        <View style={styles.section}>
          <View style={styles.reviewsHeader}>
            <Text style={styles.sectionTitle}>Student Reviews ({reviews.length})</Text>
            <View style={styles.averageRating}>
              <Ionicons name="star" size={20} color="#FFD60A" />
              <Text style={styles.averageRatingText}>{profile.rating}</Text>
            </View>
          </View>

          {reviews.map((review) => (
            <View key={review.id} style={styles.reviewCard}>
              <View style={styles.reviewHeader}>
                <Image source={{ uri: review.studentAvatar }} style={styles.reviewAvatar} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.reviewName}>{review.studentName}</Text>
                  {review.courseTitle && (
                    <Text style={styles.reviewCourse}>{review.courseTitle}</Text>
                  )}
                  <View style={styles.reviewStars}>
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Ionicons
                        key={star}
                        name={star <= review.rating ? 'star' : 'star-outline'}
                        size={16}
                        color="#FFD60A"
                      />
                    ))}
                  </View>
                </View>
                <Text style={styles.reviewDate}>{review.reviewDate}</Text>
              </View>

              <Text style={styles.reviewComment}>{review.comment}</Text>

              {review.helpful > 0 && (
                <Text style={styles.reviewHelpful}>{review.helpful} found this helpful</Text>
              )}

              {review.teacherReply ? (
                <View style={styles.replyCard}>
                  <Ionicons name="return-down-forward" size={20} color={tokens.colors.primary} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.replyLabel}>Your Reply</Text>
                    <Text style={styles.replyText}>{review.teacherReply.message}</Text>
                    <Text style={styles.replyDate}>{review.teacherReply.repliedAt}</Text>
                  </View>
                </View>
              ) : (
                <>
                  {replyingTo === review.id ? (
                    <View style={styles.replyInput}>
                      <TextInput
                        style={styles.input}
                        placeholder="Write your reply..."
                        placeholderTextColor={tokens.colors.textSecondary}
                        value={replyText}
                        onChangeText={setReplyText}
                        multiline
                      />
                      <View style={styles.replyActions}>
                        <TouchableOpacity
                          onPress={() => {
                            setReplyingTo(null);
                            setReplyText('');
                          }}
                        >
                          <Text style={styles.cancelButton}>Cancel</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                          onPress={() => handleReply(review.id)}
                          style={styles.sendButton}
                        >
                          <Text style={styles.sendButtonText}>Send</Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  ) : (
                    <TouchableOpacity onPress={() => setReplyingTo(review.id)}>
                      <Text style={styles.replyButton}>Reply to review</Text>
                    </TouchableOpacity>
                  )}
                </>
              )}
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const createStyles = (tokens: any) =>
  StyleSheet.create({
    container: {
      flex: 1,
    },
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingHorizontal: 20,
      paddingBottom: 16,
    },
    headerTitle: {
      fontSize: 28,
      fontWeight: '800',
      color: tokens.colors.onPrimary,
    },
    editButton: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: 'rgba(255, 255, 255, 0.2)',
      justifyContent: 'center',
      alignItems: 'center',
    },
    profileHeader: {
      alignItems: 'center',
      padding: 20,
      backgroundColor: tokens.colors.surface,
      borderBottomWidth: 1,
      borderBottomColor: tokens.colors.border,
    },
    avatar: {
      width: 120,
      height: 120,
      borderRadius: 60,
      marginBottom: 16,
      borderWidth: 4,
      borderColor: tokens.colors.primary,
    },
    name: {
      fontSize: 24,
      fontWeight: '800',
      color: tokens.colors.text,
      marginBottom: 4,
    },
    tagline: {
      fontSize: 15,
      color: tokens.colors.textSecondary,
      textAlign: 'center',
      fontStyle: 'italic',
      marginBottom: 12,
    },
    ratingRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      marginBottom: 16,
    },
    ratingText: {
      fontSize: 16,
      fontWeight: '600',
      color: tokens.colors.text,
    },
    statsRow: {
      flexDirection: 'row',
      width: '100%',
      paddingTop: 16,
      borderTopWidth: 1,
      borderTopColor: tokens.colors.border,
    },
    statItem: {
      flex: 1,
      alignItems: 'center',
    },
    statValue: {
      fontSize: 22,
      fontWeight: '800',
      color: tokens.colors.primary,
      marginBottom: 4,
    },
    statLabel: {
      fontSize: 13,
      fontWeight: '600',
      color: tokens.colors.textSecondary,
    },
    statDivider: {
      width: 1,
      backgroundColor: tokens.colors.border,
    },
    section: {
      padding: 20,
    },
    sectionTitle: {
      fontSize: 20,
      fontWeight: '700',
      color: tokens.colors.text,
      marginBottom: 16,
    },
    card: {
      backgroundColor: tokens.colors.surface,
      borderRadius: 12,
      padding: 16,
      borderWidth: 1,
      borderColor: tokens.colors.border,
    },
    bioText: {
      fontSize: 15,
      lineHeight: 24,
      color: tokens.colors.text,
      marginBottom: 16,
    },
    specializations: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
    },
    specBadge: {
      backgroundColor: `${tokens.colors.primary}15`,
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 16,
    },
    specText: {
      fontSize: 13,
      fontWeight: '600',
      color: tokens.colors.primary,
    },
    statsGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 12,
    },
    statsCard: {
      flex: 1,
      minWidth: '45%',
      backgroundColor: tokens.colors.surface,
      borderRadius: 12,
      padding: 16,
      alignItems: 'center',
      borderWidth: 1,
      borderColor: tokens.colors.border,
    },
    statsValue: {
      fontSize: 28,
      fontWeight: '800',
      marginBottom: 4,
    },
    statsLabel: {
      fontSize: 13,
      fontWeight: '600',
      color: tokens.colors.textSecondary,
      textAlign: 'center',
    },
    achievementCard: {
      width: 160,
      backgroundColor: tokens.colors.surface,
      borderRadius: 12,
      padding: 16,
      marginRight: 12,
      borderWidth: 2,
    },
    achievementIcon: {
      width: 60,
      height: 60,
      borderRadius: 30,
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: 12,
      alignSelf: 'center',
    },
    achievementTitle: {
      fontSize: 14,
      fontWeight: '700',
      color: tokens.colors.text,
      marginBottom: 4,
      textAlign: 'center',
    },
    achievementDesc: {
      fontSize: 12,
      color: tokens.colors.textSecondary,
      textAlign: 'center',
      marginBottom: 8,
    },
    achievementDate: {
      fontSize: 11,
      color: tokens.colors.textSecondary,
      textAlign: 'center',
    },
    qualCard: {
      flexDirection: 'row',
      backgroundColor: tokens.colors.surface,
      borderRadius: 12,
      padding: 16,
      marginBottom: 12,
      gap: 16,
      borderWidth: 1,
      borderColor: tokens.colors.border,
    },
    qualIcon: {
      width: 48,
      height: 48,
      borderRadius: 24,
      backgroundColor: `${tokens.colors.primary}15`,
      justifyContent: 'center',
      alignItems: 'center',
    },
    qualDegree: {
      fontSize: 16,
      fontWeight: '700',
      color: tokens.colors.text,
      marginBottom: 4,
    },
    qualInstitution: {
      fontSize: 14,
      fontWeight: '600',
      color: tokens.colors.primary,
      marginBottom: 4,
    },
    qualYear: {
      fontSize: 13,
      color: tokens.colors.textSecondary,
    },
    reviewsHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 16,
    },
    averageRating: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      backgroundColor: tokens.colors.surface,
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 20,
    },
    averageRatingText: {
      fontSize: 16,
      fontWeight: '700',
      color: tokens.colors.text,
    },
    reviewCard: {
      backgroundColor: tokens.colors.surface,
      borderRadius: 12,
      padding: 16,
      marginBottom: 16,
      borderWidth: 1,
      borderColor: tokens.colors.border,
    },
    reviewHeader: {
      flexDirection: 'row',
      marginBottom: 12,
      gap: 12,
    },
    reviewAvatar: {
      width: 48,
      height: 48,
      borderRadius: 24,
    },
    reviewName: {
      fontSize: 16,
      fontWeight: '700',
      color: tokens.colors.text,
      marginBottom: 2,
    },
    reviewCourse: {
      fontSize: 13,
      color: tokens.colors.primary,
      marginBottom: 4,
    },
    reviewStars: {
      flexDirection: 'row',
      gap: 2,
    },
    reviewDate: {
      fontSize: 12,
      color: tokens.colors.textSecondary,
    },
    reviewComment: {
      fontSize: 15,
      lineHeight: 22,
      color: tokens.colors.text,
      marginBottom: 12,
    },
    reviewHelpful: {
      fontSize: 13,
      color: tokens.colors.textSecondary,
      marginBottom: 12,
    },
    replyButton: {
      fontSize: 14,
      fontWeight: '600',
      color: tokens.colors.primary,
    },
    replyCard: {
      flexDirection: 'row',
      gap: 12,
      backgroundColor: `${tokens.colors.primary}10`,
      borderRadius: 8,
      padding: 12,
      marginTop: 12,
    },
    replyLabel: {
      fontSize: 12,
      fontWeight: '700',
      color: tokens.colors.primary,
      marginBottom: 4,
    },
    replyText: {
      fontSize: 14,
      color: tokens.colors.text,
      marginBottom: 4,
    },
    replyDate: {
      fontSize: 12,
      color: tokens.colors.textSecondary,
    },
    replyInput: {
      marginTop: 12,
    },
    input: {
      backgroundColor: tokens.colors.background,
      borderRadius: 8,
      padding: 12,
      fontSize: 15,
      color: tokens.colors.text,
      borderWidth: 1,
      borderColor: tokens.colors.border,
      minHeight: 80,
      textAlignVertical: 'top',
    },
    replyActions: {
      flexDirection: 'row',
      justifyContent: 'flex-end',
      gap: 12,
      marginTop: 8,
    },
    cancelButton: {
      fontSize: 15,
      fontWeight: '600',
      color: tokens.colors.textSecondary,
      paddingVertical: 8,
      paddingHorizontal: 16,
    },
    sendButton: {
      backgroundColor: tokens.colors.primary,
      paddingVertical: 8,
      paddingHorizontal: 20,
      borderRadius: 8,
    },
    sendButtonText: {
      fontSize: 15,
      fontWeight: '700',
      color: tokens.colors.onPrimary,
    },
  });
