/**
 * Class Detail Modal Component
 * Comprehensive class management with tabs for Overview, Students, Materials, and Attendance
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  ScrollView,
  TouchableOpacity,
  Image,
  TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useEducationTheme, useScopedThemedStyles } from '@/contexts/ScopedThemeProviders';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LiveClass, ClassStudent, AttendanceStatus } from '@/types/teacher';

interface ClassDetailModalProps {
  visible: boolean;
  liveClass: LiveClass | null;
  onClose: () => void;
  onMarkAttendance?: (studentId: string, status: AttendanceStatus) => void;
  onUpdateParticipation?: (studentId: string, score: number, notes?: string) => void;
  onUploadMaterial?: () => void;
  onSendReminder?: () => void;
}

type TabType = 'overview' | 'students' | 'materials' | 'attendance';

export function ClassDetailModal({
  visible,
  liveClass,
  onClose,
  onMarkAttendance,
  onUpdateParticipation,
  onUploadMaterial,
  onSendReminder,
}: ClassDetailModalProps) {
  const theme = useEducationTheme();
  const { tokens, getGradient } = theme;
  const styles = useScopedThemedStyles(createStyles, theme);
  const insets = useSafeAreaInsets();
  const [activeTab, setActiveTab] = useState<TabType>('overview');

  if (!liveClass) return null;

  const headerGradient = getGradient('header');
  const isLive = liveClass.status === 'live';
  const isScheduled = liveClass.status === 'scheduled';
  const isCompleted = liveClass.status === 'completed';

  const tabs: { id: TabType; label: string; icon: string }[] = [
    { id: 'overview', label: 'Overview', icon: 'information-circle' },
    { id: 'students', label: `Students (${liveClass.registeredCount})`, icon: 'people' },
    { id: 'materials', label: `Materials (${liveClass.materials.length})`, icon: 'document' },
    { id: 'attendance', label: 'Attendance', icon: 'checkmark-done' },
  ];

  const renderOverview = () => (
    <View>
      {/* Meeting Details */}
      {liveClass.meetingLink && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Meeting Details</Text>
          <View style={styles.infoCard}>
            <View style={styles.infoRow}>
              <Ionicons name="link" size={20} color={tokens.colors.primary} />
              <View style={{ flex: 1 }}>
                <Text style={styles.infoLabel}>Meeting Link</Text>
                <Text style={styles.infoValue} numberOfLines={1}>
                  {liveClass.meetingLink}
                </Text>
              </View>
            </View>
            {liveClass.meetingId && (
              <View style={styles.infoRow}>
                <Ionicons name="key" size={20} color={tokens.colors.primary} />
                <View>
                  <Text style={styles.infoLabel}>Meeting ID</Text>
                  <Text style={styles.infoValue}>{liveClass.meetingId}</Text>
                </View>
              </View>
            )}
            {liveClass.meetingPassword && (
              <View style={styles.infoRow}>
                <Ionicons name="lock-closed" size={20} color={tokens.colors.primary} />
                <View>
                  <Text style={styles.infoLabel}>Password</Text>
                  <Text style={styles.infoValue}>{liveClass.meetingPassword}</Text>
                </View>
              </View>
            )}
          </View>
        </View>
      )}

      {/* Agenda */}
      {liveClass.agenda.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Agenda</Text>
          {liveClass.agenda.map((item, index) => (
            <View key={item.id} style={styles.agendaItem}>
              <View style={styles.agendaNumber}>
                <Text style={styles.agendaNumberText}>{index + 1}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.agendaTitle}>{item.title}</Text>
                <Text style={styles.agendaDuration}>{item.duration} minutes</Text>
              </View>
              {item.completed && (
                <Ionicons name="checkmark-circle" size={24} color="#34C759" />
              )}
            </View>
          ))}
        </View>
      )}

      {/* Recording */}
      {liveClass.recordingUrl && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recording</Text>
          <View style={styles.recordingCard}>
            <Ionicons name="videocam" size={48} color={tokens.colors.primary} />
            <View style={{ flex: 1 }}>
              <Text style={styles.recordingTitle}>Class Recording</Text>
              <Text style={styles.recordingDuration}>
                Duration: {liveClass.recordingDuration} min
              </Text>
            </View>
            <TouchableOpacity style={styles.playButton}>
              <Ionicons name="play" size={24} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );

  const renderStudents = () => (
    <View>
      {liveClass.students.map((student) => (
        <View key={student.studentId} style={styles.studentCard}>
          <Image
            source={{ uri: student.studentAvatar || 'https://i.pravatar.cc/150' }}
            style={styles.studentAvatar}
          />
          <View style={{ flex: 1 }}>
            <Text style={styles.studentName}>{student.studentName}</Text>
            <Text style={styles.studentMeta}>
              Registered: {student.registeredAt}
            </Text>
            {student.participationScore && (
              <View style={styles.participationRow}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <Ionicons
                    key={star}
                    name={star <= student.participationScore! ? 'star' : 'star-outline'}
                    size={16}
                    color="#FFD60A"
                  />
                ))}
              </View>
            )}
          </View>
          {student.attendance && (
            <View style={[styles.attendanceBadge, styles[`attendance${student.attendance}`]]}>
              <Text style={styles.attendanceBadgeText}>
                {student.attendance.toUpperCase()}
              </Text>
            </View>
          )}
        </View>
      ))}
    </View>
  );

  const renderMaterials = () => (
    <View>
      {liveClass.materials.length === 0 ? (
        <View style={styles.emptyState}>
          <Ionicons name="document-outline" size={64} color={tokens.colors.textSecondary} />
          <Text style={styles.emptyText}>No materials uploaded yet</Text>
        </View>
      ) : (
        liveClass.materials.map((material) => (
          <View key={material.id} style={styles.materialCard}>
            <View style={styles.materialIcon}>
              <Ionicons
                name={
                  material.type === 'pdf'
                    ? 'document-text'
                    : material.type === 'video'
                    ? 'videocam'
                    : 'document'
                }
                size={32}
                color={tokens.colors.primary}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.materialTitle}>{material.title}</Text>
              <Text style={styles.materialMeta}>
                {material.size} • Uploaded {material.uploadedAt}
              </Text>
            </View>
            <TouchableOpacity>
              <Ionicons name="download-outline" size={24} color={tokens.colors.primary} />
            </TouchableOpacity>
          </View>
        ))
      )}

      <TouchableOpacity onPress={onUploadMaterial} style={styles.uploadButton}>
        <Ionicons name="add-circle" size={24} color={tokens.colors.primary} />
        <Text style={styles.uploadText}>Upload Material</Text>
      </TouchableOpacity>
    </View>
  );

  const renderAttendance = () => {
    const present = liveClass.students.filter((s) => s.attendance === 'present').length;
    const absent = liveClass.students.filter((s) => s.attendance === 'absent').length;
    const late = liveClass.students.filter((s) => s.attendance === 'late').length;

    return (
      <View>
        <View style={styles.attendanceSummary}>
          <View style={styles.summaryItem}>
            <Text style={[styles.summaryValue, { color: '#34C759' }]}>{present}</Text>
            <Text style={styles.summaryLabel}>Present</Text>
          </View>
          <View style={styles.summaryItem}>
            <Text style={[styles.summaryValue, { color: '#FF9500' }]}>{late}</Text>
            <Text style={styles.summaryLabel}>Late</Text>
          </View>
          <View style={styles.summaryItem}>
            <Text style={[styles.summaryValue, { color: '#FF3B30' }]}>{absent}</Text>
            <Text style={styles.summaryLabel}>Absent</Text>
          </View>
        </View>

        {liveClass.students.map((student) => (
          <View key={student.studentId} style={styles.attendanceCard}>
            <Image
              source={{ uri: student.studentAvatar || 'https://i.pravatar.cc/150' }}
              style={styles.studentAvatar}
            />
            <View style={{ flex: 1 }}>
              <Text style={styles.studentName}>{student.studentName}</Text>
              {student.attendanceMarkedAt && (
                <Text style={styles.studentMeta}>Marked: {student.attendanceMarkedAt}</Text>
              )}
            </View>
            <View style={styles.attendanceButtons}>
              {(['present', 'late', 'absent'] as AttendanceStatus[]).map((status) => (
                <TouchableOpacity
                  key={status}
                  onPress={() => onMarkAttendance?.(student.studentId, status)}
                  style={[
                    styles.attendanceBtn,
                    student.attendance === status && styles[`attendanceBtn${status}`],
                  ]}
                >
                  <Text
                    style={[
                      styles.attendanceBtnText,
                      student.attendance === status && styles.attendanceBtnTextActive,
                    ]}
                  >
                    {status[0].toUpperCase()}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        ))}
      </View>
    );
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <View style={[styles.container, { paddingTop: insets.top }]}>
        {/* Header */}
        <LinearGradient
          colors={headerGradient.colors as any}
          start={{ x: headerGradient.direction.x, y: headerGradient.direction.y }}
          end={{ x: 1, y: 1 }}
          style={styles.header}
        >
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <Ionicons name="close" size={28} color={tokens.colors.onPrimary} />
          </TouchableOpacity>
          <View style={styles.headerContent}>
            <Text style={styles.headerTitle} numberOfLines={2}>
              {liveClass.title}
            </Text>
            <Text style={styles.headerSubtitle}>
              {liveClass.subject} • {liveClass.date} at {liveClass.time}
            </Text>
          </View>
        </LinearGradient>

        {/* Tabs */}
        <View style={styles.tabBar}>
          {tabs.map((tab) => (
            <TouchableOpacity
              key={tab.id}
              onPress={() => setActiveTab(tab.id)}
              style={[styles.tab, activeTab === tab.id && styles.tabActive]}
            >
              <Ionicons
                name={tab.icon as any}
                size={20}
                color={activeTab === tab.id ? tokens.colors.primary : tokens.colors.textSecondary}
              />
              <Text style={[styles.tabText, activeTab === tab.id && styles.tabTextActive]}>
                {tab.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Content */}
        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {activeTab === 'overview' && renderOverview()}
          {activeTab === 'students' && renderStudents()}
          {activeTab === 'materials' && renderMaterials()}
          {activeTab === 'attendance' && renderAttendance()}
        </ScrollView>
      </View>
    </Modal>
  );
}

const createStyles = (tokens: any) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: tokens.colors.background,
    },
    header: {
      paddingHorizontal: 20,
      paddingBottom: 20,
    },
    closeButton: {
      alignSelf: 'flex-end',
      padding: 8,
    },
    headerContent: {
      marginTop: 8,
    },
    headerTitle: {
      fontSize: 24,
      fontWeight: '800',
      color: tokens.colors.onPrimary,
      marginBottom: 8,
    },
    headerSubtitle: {
      fontSize: 15,
      fontWeight: '500',
      color: tokens.colors.onPrimary,
      opacity: 0.9,
    },
    tabBar: {
      flexDirection: 'row',
      backgroundColor: tokens.colors.surface,
      borderBottomWidth: 1,
      borderBottomColor: tokens.colors.border,
    },
    tab: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
      paddingVertical: 14,
      borderBottomWidth: 3,
      borderBottomColor: 'transparent',
    },
    tabActive: {
      borderBottomColor: tokens.colors.primary,
    },
    tabText: {
      fontSize: 13,
      fontWeight: '600',
      color: tokens.colors.textSecondary,
    },
    tabTextActive: {
      color: tokens.colors.primary,
      fontWeight: '700',
    },
    content: {
      flex: 1,
      padding: 20,
    },
    section: {
      marginBottom: 24,
    },
    sectionTitle: {
      fontSize: 18,
      fontWeight: '700',
      color: tokens.colors.text,
      marginBottom: 12,
    },
    infoCard: {
      backgroundColor: tokens.colors.surface,
      borderRadius: 12,
      padding: 16,
      gap: 16,
    },
    infoRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
    },
    infoLabel: {
      fontSize: 12,
      fontWeight: '600',
      color: tokens.colors.textSecondary,
      marginBottom: 4,
    },
    infoValue: {
      fontSize: 14,
      fontWeight: '600',
      color: tokens.colors.text,
    },
    agendaItem: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      backgroundColor: tokens.colors.surface,
      borderRadius: 12,
      padding: 16,
      marginBottom: 8,
    },
    agendaNumber: {
      width: 32,
      height: 32,
      borderRadius: 16,
      backgroundColor: tokens.colors.primary,
      justifyContent: 'center',
      alignItems: 'center',
    },
    agendaNumberText: {
      fontSize: 14,
      fontWeight: '700',
      color: tokens.colors.onPrimary,
    },
    agendaTitle: {
      fontSize: 15,
      fontWeight: '600',
      color: tokens.colors.text,
      marginBottom: 4,
    },
    agendaDuration: {
      fontSize: 13,
      color: tokens.colors.textSecondary,
    },
    recordingCard: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 16,
      backgroundColor: tokens.colors.surface,
      borderRadius: 12,
      padding: 16,
    },
    recordingTitle: {
      fontSize: 16,
      fontWeight: '700',
      color: tokens.colors.text,
      marginBottom: 4,
    },
    recordingDuration: {
      fontSize: 14,
      color: tokens.colors.textSecondary,
    },
    playButton: {
      width: 48,
      height: 48,
      borderRadius: 24,
      backgroundColor: tokens.colors.primary,
      justifyContent: 'center',
      alignItems: 'center',
    },
    studentCard: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      backgroundColor: tokens.colors.surface,
      borderRadius: 12,
      padding: 16,
      marginBottom: 12,
    },
    studentAvatar: {
      width: 48,
      height: 48,
      borderRadius: 24,
    },
    studentName: {
      fontSize: 16,
      fontWeight: '700',
      color: tokens.colors.text,
      marginBottom: 4,
    },
    studentMeta: {
      fontSize: 13,
      color: tokens.colors.textSecondary,
    },
    participationRow: {
      flexDirection: 'row',
      gap: 2,
      marginTop: 4,
    },
    attendanceBadge: {
      paddingHorizontal: 10,
      paddingVertical: 6,
      borderRadius: 8,
    },
    attendancepresent: {
      backgroundColor: '#E8F5E9',
    },
    attendancelate: {
      backgroundColor: '#FFF8E1',
    },
    attendanceabsent: {
      backgroundColor: '#FFEBEE',
    },
    attendanceBadgeText: {
      fontSize: 11,
      fontWeight: '700',
    },
    materialCard: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 16,
      backgroundColor: tokens.colors.surface,
      borderRadius: 12,
      padding: 16,
      marginBottom: 12,
    },
    materialIcon: {
      width: 56,
      height: 56,
      borderRadius: 12,
      backgroundColor: `${tokens.colors.primary}15`,
      justifyContent: 'center',
      alignItems: 'center',
    },
    materialTitle: {
      fontSize: 15,
      fontWeight: '700',
      color: tokens.colors.text,
      marginBottom: 4,
    },
    materialMeta: {
      fontSize: 13,
      color: tokens.colors.textSecondary,
    },
    uploadButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      padding: 16,
      borderRadius: 12,
      borderWidth: 2,
      borderColor: tokens.colors.primary,
      borderStyle: 'dashed',
    },
    uploadText: {
      fontSize: 16,
      fontWeight: '700',
      color: tokens.colors.primary,
    },
    emptyState: {
      alignItems: 'center',
      paddingVertical: 48,
    },
    emptyText: {
      fontSize: 16,
      color: tokens.colors.textSecondary,
      marginTop: 16,
    },
    attendanceSummary: {
      flexDirection: 'row',
      backgroundColor: tokens.colors.surface,
      borderRadius: 12,
      padding: 20,
      marginBottom: 16,
    },
    summaryItem: {
      flex: 1,
      alignItems: 'center',
    },
    summaryValue: {
      fontSize: 28,
      fontWeight: '800',
      marginBottom: 4,
    },
    summaryLabel: {
      fontSize: 13,
      fontWeight: '600',
      color: tokens.colors.textSecondary,
    },
    attendanceCard: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      backgroundColor: tokens.colors.surface,
      borderRadius: 12,
      padding: 16,
      marginBottom: 12,
    },
    attendanceButtons: {
      flexDirection: 'row',
      gap: 8,
    },
    attendanceBtn: {
      width: 36,
      height: 36,
      borderRadius: 18,
      backgroundColor: tokens.colors.surfaceVariant,
      justifyContent: 'center',
      alignItems: 'center',
    },
    attendanceBtnpresent: {
      backgroundColor: '#34C759',
    },
    attendanceBtnlate: {
      backgroundColor: '#FF9500',
    },
    attendanceBtnabsent: {
      backgroundColor: '#FF3B30',
    },
    attendanceBtnText: {
      fontSize: 14,
      fontWeight: '700',
      color: tokens.colors.textSecondary,
    },
    attendanceBtnTextActive: {
      color: '#FFFFFF',
    },
  });
