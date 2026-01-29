/**
 * Live Class Card Component
 * Displays class information with status indicators and quick actions
 */

import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useEducationTheme, useScopedThemedStyles } from '@/contexts/ScopedThemeProviders';
import { LinearGradient } from 'expo-linear-gradient';
import { LiveClass, ClassStatus } from '@/types/teacher';

interface LiveClassCardProps {
  liveClass: LiveClass;
  onPress?: (liveClass: LiveClass) => void;
  onJoinPress?: (liveClass: LiveClass) => void;
}

export function LiveClassCard({ liveClass, onPress, onJoinPress }: LiveClassCardProps) {
  const theme = useEducationTheme();
  const { tokens } = theme;
  const styles = useScopedThemedStyles(createStyles, theme);

  const getStatusColor = (status: ClassStatus) => {
    switch (status) {
      case 'live':
        return '#FF3B30';
      case 'scheduled':
        return '#007AFF';
      case 'completed':
        return '#34C759';
      case 'cancelled':
        return '#8E8E93';
      default:
        return tokens.colors.textSecondary;
    }
  };

  const getStatusLabel = (status: ClassStatus) => {
    switch (status) {
      case 'live':
        return 'LIVE NOW';
      case 'scheduled':
        return 'SCHEDULED';
      case 'completed':
        return 'COMPLETED';
      case 'cancelled':
        return 'CANCELLED';
      default:
        return String(status).toUpperCase();
    }
  };

  const getStatusIcon = (status: ClassStatus) => {
    switch (status) {
      case 'live':
        return 'radio-button-on' as const;
      case 'scheduled':
        return 'time-outline' as const;
      case 'completed':
        return 'checkmark-circle' as const;
      case 'cancelled':
        return 'close-circle' as const;
      default:
        return 'information-circle' as const;
    }
  };

  const statusColor = getStatusColor(liveClass.status);
  const isLive = liveClass.status === 'live';
  const isScheduled = liveClass.status === 'scheduled';
  const isCompleted = liveClass.status === 'completed';
  const isFull = liveClass.registeredCount >= liveClass.capacity;

  const handlePress = () => {
    if (onPress) onPress(liveClass);
  };

  const handleJoin = (e: any) => {
    e.stopPropagation();
    if (onJoinPress) onJoinPress(liveClass);
  };

  return (
    <TouchableOpacity
      onPress={handlePress}
      activeOpacity={0.8}
      style={styles.container}
    >
      {/* Status Strip */}
      <View style={[styles.statusStrip, { backgroundColor: statusColor }]} />

      {/* Main Content */}
      <View style={styles.content}>
        {/* Header Row */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <View style={[styles.statusBadge, { backgroundColor: `${statusColor}20` }]}>
              <Ionicons name={getStatusIcon(liveClass.status)} size={14} color={statusColor} />
              <Text style={[styles.statusText, { color: statusColor }]}>
                {getStatusLabel(liveClass.status)}
              </Text>
            </View>
            {isLive && (
              <View style={styles.livePulse}>
                <View style={[styles.pulseRing, { borderColor: statusColor }]} />
              </View>
            )}
          </View>

          {isFull && isScheduled && (
            <View style={styles.fullBadge}>
              <Text style={styles.fullText}>FULL</Text>
            </View>
          )}
        </View>

        {/* Title & Subject */}
        <Text style={styles.title} numberOfLines={2}>
          {liveClass.title}
        </Text>
        <Text style={styles.subject}>{liveClass.subject}</Text>

        {/* Date & Time */}
        <View style={styles.dateTimeRow}>
          <View style={styles.dateTimeItem}>
            <Ionicons name="calendar-outline" size={16} color={tokens.colors.textSecondary} />
            <Text style={styles.dateTimeText}>{liveClass.date}</Text>
          </View>
          <View style={styles.dateTimeItem}>
            <Ionicons name="time-outline" size={16} color={tokens.colors.textSecondary} />
            <Text style={styles.dateTimeText}>{liveClass.time}</Text>
          </View>
          <View style={styles.dateTimeItem}>
            <Ionicons name="hourglass-outline" size={16} color={tokens.colors.textSecondary} />
            <Text style={styles.dateTimeText}>{liveClass.duration} min</Text>
          </View>
        </View>

        {/* Stats Row */}
        <View style={styles.statsRow}>
          <View style={styles.stat}>
            <Ionicons name="people" size={18} color={tokens.colors.primary} />
            <Text style={styles.statText}>
              {liveClass.registeredCount}/{liveClass.capacity}
            </Text>
          </View>

          {liveClass.waitlistCount > 0 && (
            <View style={styles.stat}>
              <Ionicons name="hourglass" size={18} color="#FF9500" />
              <Text style={[styles.statText, { color: '#FF9500' }]}>
                {liveClass.waitlistCount} waiting
              </Text>
            </View>
          )}

          {isCompleted && liveClass.averageRating && (
            <View style={styles.stat}>
              <Ionicons name="star" size={18} color="#FFD60A" />
              <Text style={styles.statText}>
                {liveClass.averageRating} ({liveClass.feedbackCount})
              </Text>
            </View>
          )}

          {isLive && liveClass.attendanceCount !== undefined && (
            <View style={styles.stat}>
              <Ionicons name="checkmark-circle" size={18} color="#34C759" />
              <Text style={styles.statText}>
                {liveClass.attendanceCount} present
              </Text>
            </View>
          )}
        </View>

        {/* Indicators */}
        <View style={styles.indicatorsRow}>
          {liveClass.materials.length > 0 && (
            <View style={styles.indicator}>
              <Ionicons name="document-attach" size={14} color={tokens.colors.textSecondary} />
              <Text style={styles.indicatorText}>{liveClass.materials.length} materials</Text>
            </View>
          )}

          {liveClass.recordingUrl && (
            <View style={styles.indicator}>
              <Ionicons name="videocam" size={14} color={tokens.colors.primary} />
              <Text style={styles.indicatorText}>Recording available</Text>
            </View>
          )}

          {!liveClass.reminderSent && isScheduled && (
            <View style={[styles.indicator, styles.warningIndicator]}>
              <Ionicons name="alert-circle" size={14} color="#FF9500" />
              <Text style={[styles.indicatorText, { color: '#FF9500' }]}>Reminder not sent</Text>
            </View>
          )}
        </View>

        {/* Action Button */}
        {(isLive || isScheduled) && (
          <TouchableOpacity
            onPress={handleJoin}
            activeOpacity={0.8}
            style={styles.joinButton}
          >
            <LinearGradient
              colors={isLive ? ['#FF3B30', '#C7110E'] : ['#6A1B9A', '#8E24AA'] as any}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.joinGradient}
            >
              <Ionicons
                name={isLive ? 'videocam' : 'enter-outline'}
                size={20}
                color="#FFFFFF"
              />
              <Text style={styles.joinText}>
                {isLive ? 'Join Live Class' : 'View Details'}
              </Text>
            </LinearGradient>
          </TouchableOpacity>
        )}
      </View>
    </TouchableOpacity>
  );
}

const createStyles = (tokens: any) =>
  StyleSheet.create({
    container: {
      backgroundColor: tokens.colors.surface,
      borderRadius: 16,
      marginBottom: 16,
      overflow: 'hidden',
      borderWidth: 1,
      borderColor: tokens.colors.border,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.08,
      shadowRadius: 8,
      elevation: 3,
    },
    statusStrip: {
      height: 4,
    },
    content: {
      padding: 16,
    },
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 12,
    },
    headerLeft: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    statusBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      paddingHorizontal: 10,
      paddingVertical: 5,
      borderRadius: 12,
    },
    statusText: {
      fontSize: 11,
      fontWeight: '700',
    },
    livePulse: {
      marginLeft: 8,
    },
    pulseRing: {
      width: 12,
      height: 12,
      borderRadius: 6,
      borderWidth: 2,
    },
    fullBadge: {
      backgroundColor: '#FF9500',
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 8,
    },
    fullText: {
      fontSize: 10,
      fontWeight: '700',
      color: '#FFFFFF',
    },
    title: {
      fontSize: 17,
      fontWeight: '700',
      color: tokens.colors.text,
      marginBottom: 4,
      lineHeight: 24,
    },
    subject: {
      fontSize: 14,
      fontWeight: '600',
      color: tokens.colors.primary,
      marginBottom: 12,
    },
    dateTimeRow: {
      flexDirection: 'row',
      gap: 16,
      marginBottom: 12,
    },
    dateTimeItem: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },
    dateTimeText: {
      fontSize: 13,
      color: tokens.colors.textSecondary,
      fontWeight: '500',
    },
    statsRow: {
      flexDirection: 'row',
      gap: 16,
      marginBottom: 12,
      paddingTop: 12,
      borderTopWidth: 1,
      borderTopColor: tokens.colors.border,
    },
    stat: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },
    statText: {
      fontSize: 14,
      fontWeight: '600',
      color: tokens.colors.text,
    },
    indicatorsRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 12,
      marginBottom: 12,
    },
    indicator: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
    },
    warningIndicator: {
      backgroundColor: '#FFF8E1',
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 8,
    },
    indicatorText: {
      fontSize: 12,
      fontWeight: '500',
      color: tokens.colors.textSecondary,
    },
    joinButton: {
      borderRadius: 12,
      overflow: 'hidden',
      marginTop: 4,
    },
    joinGradient: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      paddingVertical: 14,
    },
    joinText: {
      fontSize: 16,
      fontWeight: '700',
      color: '#FFFFFF',
    },
  });
