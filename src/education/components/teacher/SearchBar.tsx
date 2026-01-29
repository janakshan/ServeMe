/**
 * Search Bar Component
 * Search input with filter button
 */

import React from 'react';
import { View, TextInput, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useEducationTheme, useScopedThemedStyles } from '@/contexts/ScopedThemeProviders';

interface SearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
  onFilterPress?: () => void;
  placeholder?: string;
  hasActiveFilters?: boolean;
}

export function SearchBar({
  value,
  onChangeText,
  onFilterPress,
  placeholder = 'Search students...',
  hasActiveFilters = false,
}: SearchBarProps) {
  const theme = useEducationTheme();
  const { tokens } = theme;
  const styles = useScopedThemedStyles(createStyles, theme);

  const handleClear = () => {
    onChangeText('');
  };

  return (
    <View style={styles.container}>
      {/* Search Icon */}
      <Ionicons
        name="search"
        size={20}
        color={tokens.colors.textSecondary}
        style={styles.searchIcon}
      />

      {/* Input */}
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={tokens.colors.textSecondary}
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="search"
      />

      {/* Clear Button */}
      {value.length > 0 && (
        <TouchableOpacity
          onPress={handleClear}
          style={styles.clearButton}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Ionicons name="close-circle" size={20} color={tokens.colors.textSecondary} />
        </TouchableOpacity>
      )}

      {/* Filter Button */}
      {onFilterPress && (
        <TouchableOpacity
          onPress={onFilterPress}
          style={[
            styles.filterButton,
            hasActiveFilters && styles.filterButtonActive,
          ]}
        >
          <Ionicons
            name="options"
            size={20}
            color={hasActiveFilters ? tokens.colors.onPrimary : tokens.colors.text}
          />
          {hasActiveFilters && <View style={styles.filterDot} />}
        </TouchableOpacity>
      )}
    </View>
  );
}

const createStyles = (tokens: any) =>
  StyleSheet.create({
    container: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: tokens.colors.surface,
      borderRadius: 12,
      paddingHorizontal: 12,
      paddingVertical: 10,
      borderWidth: 1,
      borderColor: tokens.colors.border,
    },
    searchIcon: {
      marginRight: 8,
    },
    input: {
      flex: 1,
      fontSize: 16,
      color: tokens.colors.text,
      paddingVertical: 0,
    },
    clearButton: {
      marginLeft: 8,
    },
    filterButton: {
      marginLeft: 8,
      padding: 6,
      borderRadius: 8,
      backgroundColor: tokens.colors.surfaceVariant,
      position: 'relative',
    },
    filterButtonActive: {
      backgroundColor: tokens.colors.primary,
    },
    filterDot: {
      position: 'absolute',
      top: 4,
      right: 4,
      width: 8,
      height: 8,
      borderRadius: 4,
      backgroundColor: '#FF3B30',
      borderWidth: 1.5,
      borderColor: tokens.colors.onPrimary,
    },
  });
