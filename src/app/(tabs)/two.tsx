import React, { useMemo, useCallback, useState, useEffect } from 'react';
import { View, Text, Pressable, ScrollView, Modal, Image } from 'react-native';
import Animated, { FadeIn, FadeInDown, FadeInRight, FadeOut, SlideInDown, SlideOutDown } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { Plus, Clock, AlertCircle, FileText, ChevronRight, X, Sparkles, Check } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useGroceryStore, PurchaseHistory, ListTemplate } from '@/lib/groceryStore';
import { useTranslation } from '@/lib/i18n';
import { cn } from '@/lib/cn';

// ============================================
// TOAST MESSAGE
// ============================================

interface ToastProps {
  message: string;
  visible: boolean;
}

function Toast({ message, visible }: ToastProps) {
  if (!visible) return null;

  return (
    <Animated.View
      entering={SlideInDown.duration(300)}
      exiting={SlideOutDown.duration(300)}
      className="absolute bottom-28 left-4 right-4 bg-gray-900 rounded-xl py-3 px-4 flex-row items-center justify-center shadow-lg"
    >
      <Check size={18} color="#10B981" />
      <Text className="text-white font-medium ml-2">{message}</Text>
    </Animated.View>
  );
}

function formatDaysAgo(timestamp: number): string {
  const days = Math.floor((Date.now() - timestamp) / (1000 * 60 * 60 * 24));
  if (days === 0) return 'Today';
  if (days === 1) return 'Yesterday';
  if (days < 7) return `${days} days ago`;
  if (days < 14) return '1 week ago';
  if (days < 30) return `${Math.floor(days / 7)} weeks ago`;
  return `${Math.floor(days / 30)} months ago`;
}

function formatFrequency(days: number): string {
  if (days <= 3) return 'Every few days';
  if (days <= 7) return 'Weekly';
  if (days <= 14) return 'Bi-weekly';
  if (days <= 30) return 'Monthly';
  return 'Occasionally';
}

// ============================================
// PROBABLY OUT OF SECTION
// ============================================

interface OutOfItemProps {
  item: PurchaseHistory;
  onAdd: () => void;
  index: number;
}

function OutOfItem({ item, onAdd, index }: OutOfItemProps) {
  const handlePress = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onAdd();
  }, [onAdd]);

  const daysOverdue = Math.floor(
    (Date.now() - item.lastPurchased) / (1000 * 60 * 60 * 24) - item.averageFrequencyDays
  );

  return (
    <Animated.View entering={FadeInRight.delay(index * 60).duration(300)}>
      <Pressable
        onPress={handlePress}
        className="bg-amber-50 rounded-2xl p-4 mr-3 w-36 active:bg-amber-100"
      >
        <View className="flex-row items-center mb-2">
          <AlertCircle size={14} color="#D97706" />
          <Text className="text-xs text-amber-700 font-medium ml-1">
            {daysOverdue}+ days late
          </Text>
        </View>
        <Text className="text-base font-medium text-gray-900 mb-1" numberOfLines={1}>
          {item.itemName}
        </Text>
        <Text className="text-xs text-gray-500">
          Usually {formatFrequency(item.averageFrequencyDays).toLowerCase()}
        </Text>
      </Pressable>
    </Animated.View>
  );
}

// ============================================
// SUGGESTION ROW
// ============================================

interface SuggestionRowProps {
  suggestion: PurchaseHistory;
  onAdd: () => void;
  index: number;
  isLast: boolean;
}

function SuggestionRow({ suggestion, onAdd, index, isLast }: SuggestionRowProps) {
  const handlePress = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onAdd();
  }, [onAdd]);

  const daysSinceLastPurchase = Math.floor(
    (Date.now() - suggestion.lastPurchased) / (1000 * 60 * 60 * 24)
  );
  const isOverdue = daysSinceLastPurchase > suggestion.averageFrequencyDays;

  return (
    <Animated.View entering={FadeInDown.delay(index * 40).duration(300)}>
      <Pressable
        onPress={handlePress}
        className={cn(
          'flex-row items-center py-3.5 px-4 active:bg-gray-50',
          !isLast && 'border-b border-gray-100'
        )}
      >
        <View className="flex-1">
          <Text className="text-base text-gray-900">{suggestion.itemName}</Text>
          <Text className="text-sm text-gray-400 mt-0.5">
            {formatFrequency(suggestion.averageFrequencyDays)} • Last{' '}
            {formatDaysAgo(suggestion.lastPurchased).toLowerCase()}
          </Text>
        </View>

        {isOverdue && (
          <View className="bg-amber-100 px-2 py-1 rounded mr-3">
            <Text className="text-amber-700 text-xs font-medium">Due</Text>
          </View>
        )}

        <View className="w-8 h-8 rounded-full bg-teal-500 items-center justify-center">
          <Plus size={18} color="white" strokeWidth={2.5} />
        </View>
      </Pressable>
    </Animated.View>
  );
}

// ============================================
// HISTORY ROW
// ============================================

interface HistoryRowProps {
  item: PurchaseHistory;
  index: number;
  isLast: boolean;
}

function HistoryRow({ item, index, isLast }: HistoryRowProps) {
  return (
    <Animated.View
      entering={FadeInDown.delay(index * 30).duration(200)}
      className={cn(
        'flex-row items-center py-3 px-4',
        !isLast && 'border-b border-gray-100'
      )}
    >
      <View className="flex-1">
        <Text className="text-base text-gray-900">{item.itemName}</Text>
        <Text className="text-sm text-gray-400">
          {item.purchaseDates.length} purchases
        </Text>
      </View>
      <Text className="text-sm text-gray-400">
        {formatDaysAgo(item.lastPurchased)}
      </Text>
    </Animated.View>
  );
}

// ============================================
// TEMPLATE CARD
// ============================================

interface TemplateCardProps {
  template: ListTemplate;
  onApply: () => void;
  index: number;
}

function TemplateCard({ template, onApply, index }: TemplateCardProps) {
  const handlePress = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onApply();
  }, [onApply]);

  return (
    <Animated.View entering={FadeInRight.delay(index * 80).duration(300)}>
      <Pressable
        onPress={handlePress}
        className="bg-white rounded-2xl p-4 mr-3 w-44 border border-gray-100 active:bg-gray-50"
      >
        <View className="w-10 h-10 rounded-xl bg-teal-50 items-center justify-center mb-3">
          <FileText size={20} color="#0D9488" />
        </View>
        <Text className="text-base font-medium text-gray-900 mb-1" numberOfLines={1}>
          {template.name}
        </Text>
        <Text className="text-xs text-gray-500">
          {template.itemNames.length} items
        </Text>
      </Pressable>
    </Animated.View>
  );
}

// ============================================
// TEMPLATE DETAIL MODAL
// ============================================

interface TemplateModalProps {
  visible: boolean;
  template: ListTemplate | null;
  onClose: () => void;
  onApply: () => void;
}

function TemplateModal({ visible, template, onClose, onApply }: TemplateModalProps) {
  if (!template) return null;

  const handleClose = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onClose();
  };

  const handleApply = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onApply();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View className="flex-1 bg-black/50 justify-end">
        <View className="bg-white rounded-t-3xl max-h-[80%]">
          <View className="flex-row items-center justify-between p-6 pb-4 border-b border-gray-100">
            <View>
              <Text className="text-lg font-semibold text-gray-900">
                {template.name}
              </Text>
              <Text className="text-sm text-gray-500 mt-0.5">
                {template.itemNames.length} items
              </Text>
            </View>
            <Pressable onPress={handleClose} className="p-1">
              <X size={24} color="#9CA3AF" />
            </Pressable>
          </View>

          <ScrollView className="p-6 pt-4" showsVerticalScrollIndicator={false}>
            {template.itemNames.map((item, index) => (
              <View
                key={`${item.name}-${index}`}
                className={cn(
                  'py-3',
                  index < template.itemNames.length - 1 && 'border-b border-gray-100'
                )}
              >
                <Text className="text-base text-gray-900">{item.name}</Text>
                {item.quantity && (
                  <Text className="text-sm text-gray-500 mt-0.5">
                    {item.quantity} {item.unit}
                  </Text>
                )}
              </View>
            ))}
          </ScrollView>

          <View className="p-6 pt-4 border-t border-gray-100">
            <Pressable
              onPress={handleApply}
              className="py-4 rounded-xl bg-teal-500 active:bg-teal-600"
            >
              <Text className="text-center text-base font-semibold text-white">
                Add All to List
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

// ============================================
// MAIN SCREEN
// ============================================

export default function SmartScreen() {
  const insets = useSafeAreaInsets();
  const { t, isRTL } = useTranslation();
  const [selectedTemplate, setSelectedTemplate] = useState<ListTemplate | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const purchaseHistory = useGroceryStore((s) => s.purchaseHistory);
  const templates = useGroceryStore((s) => s.templates);
  const getSuggestions = useGroceryStore((s) => s.getSuggestions);
  const getProbablyOutOf = useGroceryStore((s) => s.getProbablyOutOf);
  const getHistoryByPeriod = useGroceryStore((s) => s.getHistoryByPeriod);
  const addSuggestionToList = useGroceryStore((s) => s.addSuggestionToList);
  const addAllSuggestions = useGroceryStore((s) => s.addAllSuggestions);
  const applyTemplate = useGroceryStore((s) => s.applyTemplate);

  const suggestions = useMemo(() => getSuggestions(), [purchaseHistory, getSuggestions]);
  const probablyOutOf = useMemo(() => getProbablyOutOf(), [purchaseHistory, getProbablyOutOf]);
  const historyByPeriod = useMemo(() => getHistoryByPeriod(), [purchaseHistory, getHistoryByPeriod]);

  // Auto-hide toast after 2 seconds
  useEffect(() => {
    if (toastMessage) {
      const timer = setTimeout(() => {
        setToastMessage(null);
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [toastMessage]);

  const handleAddOutOfItem = useCallback((itemName: string) => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    addSuggestionToList(itemName);
    setToastMessage(`${itemName} - ${t('addedToList')}`);
  }, [addSuggestionToList, t]);

  const handleAddAll = useCallback(() => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    addAllSuggestions();
    setToastMessage(t('addedToList'));
  }, [addAllSuggestions, t]);

  const handleApplyTemplate = useCallback(() => {
    if (selectedTemplate) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      applyTemplate(selectedTemplate.id);
      setSelectedTemplate(null);
      setToastMessage(`${selectedTemplate.name} - ${t('addedToList')}`);
    }
  }, [selectedTemplate, applyTemplate, t]);

  const hasHistory = Object.keys(purchaseHistory).length > 0;
  const hasSuggestions = suggestions.length > 0;
  const hasOutOf = probablyOutOf.length > 0;

  return (
    <View className="flex-1 bg-gray-50" style={{ direction: isRTL ? 'rtl' : 'ltr' }}>
      {/* Header */}
      <View style={{ paddingTop: insets.top + 8 }} className="px-5 pb-4">
        <View className="flex-row items-center">
          <Image
            source={require('../../../public/untitled-design--1-.png')}
            style={{ width: 32, height: 32 }}
            resizeMode="contain"
          />
          <Text className="text-2xl font-bold text-gray-900 ml-2">{t('smartList')}</Text>
        </View>
      </View>

      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingBottom: insets.bottom + 100 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Ready Lists (Templates) */}
        <View className="mb-6">
          <View className="flex-row items-center px-5 mb-3">
            <Sparkles size={16} color="#0D9488" />
            <Text className="text-sm font-semibold text-teal-700 ml-2">
              {t('readyLists')}
            </Text>
          </View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 20 }}
            style={{ flexGrow: 0 }}
          >
            {templates.map((template, index) => (
              <TemplateCard
                key={template.id}
                template={template}
                onApply={() => setSelectedTemplate(template)}
                index={index}
              />
            ))}
          </ScrollView>
        </View>

        {/* Probably Out Of */}
        {hasOutOf && (
          <View className="mb-6">
            <View className="flex-row items-center px-5 mb-3">
              <AlertCircle size={16} color="#D97706" />
              <Text className="text-sm font-semibold text-amber-700 ml-2">
                {t('probablyOutOf')}
              </Text>
            </View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingHorizontal: 20 }}
              style={{ flexGrow: 0 }}
            >
              {probablyOutOf.map((item, index) => (
                <OutOfItem
                  key={item.itemName}
                  item={item}
                  onAdd={() => handleAddOutOfItem(item.itemName)}
                  index={index}
                />
              ))}
            </ScrollView>
          </View>
        )}

        {/* Suggestions */}
        {hasSuggestions && (
          <View className="mb-6">
            <View className="flex-row items-center justify-between px-5 mb-2">
              <Text className="text-xs font-medium text-gray-400 uppercase tracking-wider">
                {t('history')}
              </Text>
              <Pressable onPress={handleAddAll} className="active:opacity-50">
                <Text className="text-xs font-medium text-teal-600">{t('addAll')}</Text>
              </Pressable>
            </View>
            <View className="bg-white mx-4 rounded-xl overflow-hidden">
              {suggestions.slice(0, 6).map((suggestion, index) => (
                <SuggestionRow
                  key={suggestion.itemName}
                  suggestion={suggestion}
                  onAdd={() => addSuggestionToList(suggestion.itemName)}
                  index={index}
                  isLast={index === Math.min(suggestions.length, 6) - 1}
                />
              ))}
            </View>
          </View>
        )}

        {/* Purchase History - By Period */}
        {hasHistory && (
          <View>
            <View className="px-5 mb-2">
              <Text className="text-xs font-medium text-gray-400 uppercase tracking-wider">
                {t('history')}
              </Text>
            </View>

            {/* This Week */}
            {historyByPeriod.week.length > 0 && (
              <View className="mb-4">
                <View className="flex-row items-center px-5 mb-2">
                  <Clock size={14} color="#6B7280" />
                  <Text className="text-sm font-medium text-gray-600 ml-2">{t('thisWeek')}</Text>
                </View>
                <View className="bg-white mx-4 rounded-xl overflow-hidden">
                  {historyByPeriod.week.slice(0, 5).map((item, index) => (
                    <HistoryRow
                      key={item.itemName}
                      item={item}
                      index={index}
                      isLast={index === Math.min(historyByPeriod.week.length, 5) - 1}
                    />
                  ))}
                </View>
              </View>
            )}

            {/* This Month */}
            {historyByPeriod.month.length > 0 && (
              <View className="mb-4">
                <View className="flex-row items-center px-5 mb-2">
                  <Clock size={14} color="#6B7280" />
                  <Text className="text-sm font-medium text-gray-600 ml-2">{t('thisMonth')}</Text>
                </View>
                <View className="bg-white mx-4 rounded-xl overflow-hidden">
                  {historyByPeriod.month.slice(0, 5).map((item, index) => (
                    <HistoryRow
                      key={item.itemName}
                      item={item}
                      index={index}
                      isLast={index === Math.min(historyByPeriod.month.length, 5) - 1}
                    />
                  ))}
                </View>
              </View>
            )}

            {/* Older */}
            {historyByPeriod.older.length > 0 && (
              <View className="mb-4">
                <View className="flex-row items-center px-5 mb-2">
                  <Clock size={14} color="#9CA3AF" />
                  <Text className="text-sm font-medium text-gray-400 ml-2">{t('older')}</Text>
                </View>
                <View className="bg-white mx-4 rounded-xl overflow-hidden">
                  {historyByPeriod.older.slice(0, 5).map((item, index) => (
                    <HistoryRow
                      key={item.itemName}
                      item={item}
                      index={index}
                      isLast={index === Math.min(historyByPeriod.older.length, 5) - 1}
                    />
                  ))}
                </View>
              </View>
            )}
          </View>
        )}

        {/* Empty state */}
        {!hasHistory && (
          <Animated.View
            entering={FadeIn.delay(200)}
            className="items-center justify-center py-16 px-8"
          >
            <View className="w-16 h-16 rounded-full bg-gray-100 items-center justify-center mb-4">
              <Sparkles size={28} color="#9CA3AF" />
            </View>
            <Text className="text-gray-500 text-base text-center leading-6">
              {t('noHistory')}
            </Text>
            <Text className="text-gray-400 text-sm text-center leading-5 mt-2">
              {t('startShopping')}
            </Text>
          </Animated.View>
        )}
      </ScrollView>

      {/* Template Detail Modal */}
      <TemplateModal
        visible={selectedTemplate !== null}
        template={selectedTemplate}
        onClose={() => setSelectedTemplate(null)}
        onApply={handleApplyTemplate}
      />

      {/* Toast Message */}
      <Toast message={toastMessage ?? ''} visible={toastMessage !== null} />
    </View>
  );
}
