/**
 * Live Classes Screen
 * Manage live classes with status filters and comprehensive features
 */

import React, { useState, useEffect, useMemo } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Alert } from 'react-native';
import { useEducationTheme, useScopedThemedStyles } from '@/contexts/ScopedThemeProviders';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LiveClassCard, ClassDetailModal } from '@/src/education/components/teacher';
import { teacherEducationApi } from '@/services/api/teacherEducation';
import { LiveClass, ClassStatus, AttendanceStatus } from '@/types/teacher';

type FilterType = 'all' | 'live' | 'scheduled' | 'completed';

export default function ClassesScreen() {
  const theme = useEducationTheme();
  const { tokens, getGradient } = theme;
  const styles = useScopedThemedStyles(createStyles, theme);
  const insets = useSafeAreaInsets();

  const [classes, setClasses] = useState<LiveClass[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedClass, setSelectedClass] = useState<LiveClass | null>(null);
  const [filter, setFilter] = useState<FilterType>('all');

  const headerGradient = getGradient('header');

  useEffect(() => {
    loadClasses();
  }, []);

  const loadClasses = async () => {
    try {
      setIsLoading(true);
      const data = await teacherEducationApi.getLiveClasses();
      setClasses(data);
    } catch (error) {
      console.error('Failed to load classes:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const filteredClasses = useMemo(() => {
    if (filter === 'all') return classes;
    return classes.filter((c) => {
      if (filter === 'live') return c.status === 'live';
      if (filter === 'scheduled') return c.status === 'scheduled';
      if (filter === 'completed') return c.status === 'completed';
      return true;
    });
  }, [classes, filter]);

  // Calculate counts
  const liveCount = classes.filter(c => c.status === 'live').length;
  const scheduledCount = classes.filter(c => c.status === 'scheduled').length;
  const completedCount = classes.filter(c => c.status === 'completed').length;
  const totalRegistrations = classes.reduce((sum, c) => sum + c.registeredCount, 0);
  const totalWaitlist = classes.reduce((sum, c) => sum + c.waitlistCount, 0);

  const handleClassPress = (liveClass: LiveClass) => {
    setSelectedClass(liveClass);
  };

  const handleJoinClass = (liveClass: LiveClass) => {
    if (liveClass.status === 'live' && liveClass.meetingLink) {
      Alert.alert(
        'Join Live Class',
        `Would you like to join "${liveClass.title}"?`,
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Join',
            onPress: () => {
              console.log('Opening meeting link:', liveClass.meetingLink);
              // In real app: Linking.openURL(liveClass.meetingLink)
            },
          },
        ]
      );
    } else {
      setSelectedClass(liveClass);
    }
  };

  const handleMarkAttendance = async (studentId: string, status: AttendanceStatus) => {
    if (!selectedClass) return;

    try {
      await teacherEducationApi.markAttendance(selectedClass.id, studentId, status);

      // Update local state
      setSelectedClass((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          students: prev.students.map((s) =>
            s.studentId === studentId ? { ...s, attendance: status } : s
          ),
        };
      });

      Alert.alert('Success', 'Attendance marked successfully');
    } catch (error) {
      console.error('Failed to mark attendance:', error);
      Alert.alert('Error', 'Failed to mark attendance');
    }
  };

  const handleSendReminder = async () => {
    if (!selectedClass) return;

    try {
      await teacherEducationApi.sendClassReminder(selectedClass.id);
      Alert.alert('Success', 'Reminders sent to all registered students');

      // Update local state
      setSelectedClass((prev) => (prev ? { ...prev, reminderSent: true } : prev));
    } catch (error) {
      console.error('Failed to send reminder:', error);
      Alert.alert('Error', 'Failed to send reminders');
    }
  };

  const renderClass = ({ item }: { item: LiveClass }) => (
    <LiveClassCard
      liveClass={item}
      onPress={handleClassPress}
      onJoinPress={handleJoinClass}
    />
  );

  const renderHeader = () => (
    <View>
      {/* Summary Stats */}
      <View style={styles.summary}>
        <View style={styles.summaryRow}>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryValue}>{classes.length}</Text>
            <Text style={styles.summaryLabel}>Total Classes</Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryItem}>
            <Text style={styles.summaryValue}>{totalRegistrations}</Text>
            <Text style={styles.summaryLabel}>Registrations</Text>
          </View>
        </View>
        {liveCount > 0 && (
          <>
            <View style={styles.summaryDivider} />
            <View style={styles.summaryRow}>
              <View style={styles.summaryItem}>
                <Text style={[styles.summaryValue, styles.liveValue]}>{liveCount}</Text>
                <Text style={styles.summaryLabel}>Live Now</Text>
              </View>
              {totalWaitlist > 0 && (
                <>
                  <View style={styles.summaryDivider} />
                  <View style={styles.summaryItem}>
                    <Text style={[styles.summaryValue, styles.waitlistValue]}>
                      {totalWaitlist}
                    </Text>
                    <Text style={styles.summaryLabel}>Waitlisted</Text>
                  </View>
                </>
              )}
            </View>
          </>
        )}
      </View>

      {/* Filter Buttons */}
      <View style={styles.filterBar}>
        <TouchableOpacity
          onPress={() => setFilter('all')}
          style={[styles.filterButton, filter === 'all' && styles.filterButtonActive]}
        >
          <Text style={[styles.filterText, filter === 'all' && styles.filterTextActive]}>
            All ({classes.length})
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => setFilter('live')}
          style={[styles.filterButton, filter === 'live' && styles.filterButtonActive]}
        >
          <Ionicons
            name="radio-button-on"
            size={16}
            color={filter === 'live' ? tokens.colors.onPrimary : '#FF3B30'}
          />
          <Text style={[styles.filterText, filter === 'live' && styles.filterTextActive]}>
            Live ({liveCount})
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => setFilter('scheduled')}
          style={[styles.filterButton, filter === 'scheduled' && styles.filterButtonActive]}
        >
          <Ionicons
            name="time-outline"
            size={16}
            color={filter === 'scheduled' ? tokens.colors.onPrimary : tokens.colors.textSecondary}
          />
          <Text style={[styles.filterText, filter === 'scheduled' && styles.filterTextActive]}>
            Scheduled ({scheduledCount})
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => setFilter('completed')}
          style={[styles.filterButton, filter === 'completed' && styles.filterButtonActive]}
        >
          <Ionicons
            name="checkmark-circle"
            size={16}
            color={filter === 'completed' ? tokens.colors.onPrimary : tokens.colors.textSecondary}
          />
          <Text style={[styles.filterText, filter === 'completed' && styles.filterTextActive]}>
            Completed ({completedCount})
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderEmpty = () => (
    <View style={styles.emptyState}>
      <Ionicons name="videocam-outline" size={64} color={tokens.colors.textSecondary} />
      <Text style={styles.emptyTitle}>No classes found</Text>
      <Text style={styles.emptyText}>
        {filter === 'all'
          ? 'Schedule your first live class to start teaching'
          : `No ${filter} classes at the moment`}
      </Text>
      {filter === 'all' && (
        <TouchableOpacity style={styles.createButton}>
          <LinearGradient
            colors={[tokens.colors.primary, '#8E24AA'] as any}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.createGradient}
          >
            <Ionicons name="add-circle" size={20} color={tokens.colors.onPrimary} />
            <Text style={styles.createText}>Schedule Class</Text>
          </LinearGradient>
        </TouchableOpacity>
      )}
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
          <Text style={styles.headerTitle}>Live Classes</Text>
          <View style={styles.headerActions}>
            <TouchableOpacity
              onPress={loadClasses}
              style={styles.refreshButton}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Ionicons name="refresh" size={22} color={tokens.colors.onPrimary} />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => console.log('Schedule new class')}
              style={styles.addButton}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Ionicons name="add" size={26} color={tokens.colors.onPrimary} />
            </TouchableOpacity>
          </View>
        </View>
      </LinearGradient>

      {/* Class List */}
      <FlatList
        data={filteredClasses}
        renderItem={renderClass}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={!isLoading ? renderEmpty : null}
        contentContainerStyle={[
          styles.listContent,
          filteredClasses.length === 0 && styles.emptyList,
        ]}
        showsVerticalScrollIndicator={false}
      />

      {/* Class Detail Modal */}
      <ClassDetailModal
        visible={selectedClass !== null}
        liveClass={selectedClass}
        onClose={() => setSelectedClass(null)}
        onMarkAttendance={handleMarkAttendance}
        onSendReminder={handleSendReminder}
        onUploadMaterial={() => console.log('Upload material')}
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
    headerActions: {
      flexDirection: 'row',
      gap: 12,
    },
    refreshButton: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: 'rgba(255, 255, 255, 0.2)',
      justifyContent: 'center',
      alignItems: 'center',
    },
    addButton: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: 'rgba(255, 255, 255, 0.3)',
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
    liveValue: {
      color: '#FF3B30',
    },
    waitlistValue: {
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
      paddingHorizontal: 12,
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
      fontSize: 12,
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
