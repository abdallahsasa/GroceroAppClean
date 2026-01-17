import React, { useMemo, useCallback } from 'react';
import { View, Text, Pressable, TextInput } from 'react-native';
import Animated, {
  FadeIn,
  FadeOut,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { COMMON_GROCERIES } from '@/lib/commonGroceries';
import { useGroceryStore, PurchaseHistory } from '@/lib/groceryStore';
import { cn } from '@/lib/cn';

interface AutocompleteSuggestion {
  name: string;
  type: 'history' | 'common' | 'recent';
  frequency?: number;
  lastPurchased?: number;
  isInList: boolean;
}

interface GroceryAutocompleteProps {
  value: string;
  onChangeText: (text: string) => void;
  onSelectItem: (name: string) => void;
  onSubmit: () => void;
  isFocused: boolean;
  onFocus: () => void;
  onBlur: () => void;
  inputRef?: React.RefObject<TextInput | null>;
}

const MAX_SUGGESTIONS = 6;

export function GroceryAutocomplete({
  value,
  onChangeText,
  onSelectItem,
  onSubmit,
  isFocused,
  onFocus,
  onBlur,
  inputRef,
}: GroceryAutocompleteProps) {
  const purchaseHistory = useGroceryStore((s) => s.purchaseHistory);
  const currentList = useGroceryStore((s) => s.currentList);

  // Get current list item names for checking duplicates
  const currentListNames = useMemo(() => {
    return new Set(currentList.map((item) => item.name.toLowerCase()));
  }, [currentList]);

  // Generate suggestions based on input
  const suggestions = useMemo((): AutocompleteSuggestion[] => {
    const query = value.toLowerCase().trim();
    const results: AutocompleteSuggestion[] = [];
    const addedNames = new Set<string>();

    const addSuggestion = (
      name: string,
      type: AutocompleteSuggestion['type'],
      history?: PurchaseHistory
    ) => {
      const lowerName = name.toLowerCase();
      if (addedNames.has(lowerName)) return;
      addedNames.add(lowerName);

      results.push({
        name,
        type,
        frequency: history?.purchaseDates.length,
        lastPurchased: history?.lastPurchased,
        isInList: currentListNames.has(lowerName),
      });
    };

    // If input is empty, show recent items
    if (!query) {
      // Show items from purchase history sorted by recency
      const recentHistory = Object.values(purchaseHistory)
        .sort((a, b) => b.lastPurchased - a.lastPurchased)
        .slice(0, MAX_SUGGESTIONS);

      recentHistory.forEach((item) => {
        addSuggestion(item.itemName, 'recent', item);
      });

      return results;
    }

    // 1. Personal history first - prefix matches
    const historyItems = Object.values(purchaseHistory);
    const historyPrefixMatches = historyItems
      .filter((item) => item.itemName.toLowerCase().startsWith(query))
      .sort((a, b) => {
        // Sort by frequency, then recency
        const freqDiff = b.purchaseDates.length - a.purchaseDates.length;
        if (freqDiff !== 0) return freqDiff;
        return b.lastPurchased - a.lastPurchased;
      });

    historyPrefixMatches.forEach((item) => {
      addSuggestion(item.itemName, 'history', item);
    });

    // 2. Personal history - partial matches (contains but not prefix)
    const historyPartialMatches = historyItems
      .filter(
        (item) =>
          !item.itemName.toLowerCase().startsWith(query) &&
          item.itemName.toLowerCase().includes(query)
      )
      .sort((a, b) => b.purchaseDates.length - a.purchaseDates.length);

    historyPartialMatches.forEach((item) => {
      if (results.length < MAX_SUGGESTIONS) {
        addSuggestion(item.itemName, 'history', item);
      }
    });

    // 3. Common groceries - prefix matches
    const commonPrefixMatches = COMMON_GROCERIES.filter((name) =>
      name.toLowerCase().startsWith(query)
    );

    commonPrefixMatches.forEach((name) => {
      if (results.length < MAX_SUGGESTIONS) {
        addSuggestion(name, 'common');
      }
    });

    // 4. Common groceries - partial matches
    const commonPartialMatches = COMMON_GROCERIES.filter(
      (name) =>
        !name.toLowerCase().startsWith(query) &&
        name.toLowerCase().includes(query)
    );

    commonPartialMatches.forEach((name) => {
      if (results.length < MAX_SUGGESTIONS) {
        addSuggestion(name, 'common');
      }
    });

    return results.slice(0, MAX_SUGGESTIONS);
  }, [value, purchaseHistory, currentListNames]);

  const handleSelectSuggestion = useCallback(
    (suggestion: AutocompleteSuggestion) => {
      if (suggestion.isInList) return;
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      onSelectItem(suggestion.name);
    },
    [onSelectItem]
  );

  const handleFocusWithHaptic = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onFocus();
  }, [onFocus]);

  const handleSubmitWithHaptic = useCallback(() => {
    if (value.trim()) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    onSubmit();
  }, [onSubmit, value]);

  const showSuggestions = isFocused && suggestions.length > 0;

  return (
    <View>
      {/* Input field */}
      <View className="bg-gray-100 rounded-xl">
        <TextInput
          ref={inputRef}
          value={value}
          onChangeText={onChangeText}
          onFocus={handleFocusWithHaptic}
          onBlur={onBlur}
          onSubmitEditing={handleSubmitWithHaptic}
          placeholder="Add an item..."
          placeholderTextColor="#8E8E93"
          returnKeyType="done"
          autoCorrect={false}
          autoCapitalize="words"
          className="px-4 py-3.5 text-gray-900 text-base"
        />
      </View>

      {/* Suggestions dropdown */}
      {showSuggestions && (
        <Animated.View
          entering={FadeIn.duration(150)}
          exiting={FadeOut.duration(100)}
          className="mt-2"
        >
          <View className="bg-gray-100 rounded-xl overflow-hidden">
            {suggestions.map((suggestion, index) => (
              <SuggestionRow
                key={`${suggestion.name}-${index}`}
                suggestion={suggestion}
                onPress={() => handleSelectSuggestion(suggestion)}
                isLast={index === suggestions.length - 1}
              />
            ))}
          </View>
        </Animated.View>
      )}
    </View>
  );
}

interface SuggestionRowProps {
  suggestion: AutocompleteSuggestion;
  onPress: () => void;
  isLast: boolean;
}

function SuggestionRow({ suggestion, onPress, isLast }: SuggestionRowProps) {
  const scale = useSharedValue(1);

  const handlePressIn = () => {
    if (!suggestion.isInList) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      scale.value = withSpring(0.98);
    }
  };

  const handlePressOut = () => {
    scale.value = withSpring(1);
  };

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View style={animatedStyle}>
      <Pressable
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={suggestion.isInList}
        className={cn(
          'flex-row items-center px-4 py-3',
          !isLast && 'border-b border-gray-200',
          suggestion.isInList ? 'opacity-40' : 'active:bg-gray-200'
        )}
      >
        {/* Item name */}
        <Text
          className={cn(
            'flex-1 text-base text-gray-900',
            suggestion.isInList && 'text-gray-500'
          )}
        >
          {suggestion.name}
        </Text>

        {/* Status indicator */}
        {suggestion.isInList && (
          <Text className="text-xs text-gray-400">Added</Text>
        )}
      </Pressable>
    </Animated.View>
  );
}
