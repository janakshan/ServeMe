/**
 * Bulk Action Bar Component
 * Action bar for multi-select operations
 */

import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useEducationTheme, useScopedThemedStyles } from '@/contexts/ScopedThemeProviders';
import { LinearGradient } from 'expo-linear-gradient';

interface BulkActionBarProps {
  selectedCount: number;
  onClose: () => void;
  onSendMessage: () => void;
  onSendAnnouncement: () => void;
  onAssignTask: () => void;
  onExport: () => void;
}

export function BulkActionBar({
  selectedCount,
  onClose,
  onSendMessage,
  onSendAnnouncement,
  onAssignTask,
  onExport,
}: BulkActionBarProps) {
  const theme = useEducationTheme();
  const { tokens } = theme;
  const styles = useScopedThemedStyles(createStyles, theme);

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={[tokens.colors.primary, '#8E24AA']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.gradient}
      >
        {/* Selection Info */}
        <View style={styles.leftSection}>
          <TouchableOpacity onPress={onClose} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
            <Ionicons name="close" size={24} color={tokens.colors.onPrimary} />
          </TouchableOpacity>
          <Text style={styles.countText}>
            {selectedCount} selected
          </Text>
        </View>

        {/* Actions */}
        <View style={styles.rightSection}>
          <TouchableOpacity
            onPress={onSendMessage}
            style={styles.actionButton}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Ionicons name="chatbubble-outline" size={22} color={tokens.colors.onPrimary} />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={onSendAnnouncement}
            style={styles.actionButton}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Ionicons name="megaphone-outline" size={22} color={tokens.colors.onPrimary} />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={onAssignTask}
            style={styles.actionButton}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Ionicons name="clipboard-outline" size={22} color={tokens.colors.onPrimary} />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={onExport}
            style={styles.actionButton}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Ionicons name="download-outline" size={22} color={tokens.colors.onPrimary} />
          </TouchableOpacity>
        </View>
      </LinearGradient>
    </View>
  );
}

const createStyles = (tokens: any) =>
  StyleSheet.create({
    container: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: -2 },
      shadowOpacity: 0.1,
      shadowRadius: 8,
      elevation: 8,
    },
    gradient: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 20,
      paddingVertical: 14,
    },
    leftSection: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 16,
    },
    countText: {
      fontSize: 16,
      fontWeight: '700',
      color: tokens.colors.onPrimary,
    },
    rightSection: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 20,
    },
    actionButton: {
      width: 36,
      height: 36,
      borderRadius: 18,
      backgroundColor: 'rgba(255, 255, 255, 0.2)',
      justifyContent: 'center',
      alignItems: 'center',
    },
  });
