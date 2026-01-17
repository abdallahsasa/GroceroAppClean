import React, { useState, useCallback, useMemo, useRef } from 'react';
import { KeyboardAvoidingView, Platform } from 'react-native';

import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  Keyboard,
  Modal,
  Image,
} from 'react-native';
import Animated, {
  FadeIn,
  FadeInRight,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
  runOnJS,
} from 'react-native-reanimated';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import * as Haptics from 'expo-haptics';
import { Check, GripVertical, Minus, Plus, X, Clock, RotateCcw, Save, FileText } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useGroceryStore, GroceryItem, MeasurementUnit, ShoppingSession, ListTemplate } from '@/lib/groceryStore';
import { useTranslation } from '@/lib/i18n';
import { GroceryAutocomplete } from '@/components/GroceryAutocomplete';
import { cn } from '@/lib/cn';

const UNITS: { value: MeasurementUnit; label: string }[] = [
  { value: 'pcs', label: 'pcs' },
  { value: 'kg', label: 'kg' },
  { value: 'g', label: 'g' },
  { value: 'l', label: 'L' },
  { value: 'ml', label: 'ml' },
];

function formatSessionDate(timestamp: number): string {
  const now = Date.now();
  const diff = now - timestamp;
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));

  if (days === 0) return 'Today';
  if (days === 1) return 'Yesterday';
  if (days < 7) return `${days} days ago`;

  const date = new Date(timestamp);
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

// ============================================
// RECENT SESSION CARD
// ============================================

interface RecentSessionCardProps {
  session: ShoppingSession;
  onApply: () => void;
  index: number;
}

function RecentSessionCard({ session, onApply, index }: RecentSessionCardProps) {
  const handlePress = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onApply();
  }, [onApply]);

  const itemPreview = session.items
    .slice(0, 3)
    .map((item) => item.name)
    .join(', ');
  const moreCount = session.items.length - 3;

  return (
    <Animated.View entering={FadeInRight.delay(index * 60).duration(300)}>
      <Pressable
        onPress={handlePress}
        className="bg-white rounded-2xl p-4 mr-3 w-44 border border-gray-100 active:bg-gray-50"
      >
        <View className="flex-row items-center mb-2">
          <View className="w-8 h-8 rounded-full bg-teal-50 items-center justify-center">
            <RotateCcw size={16} color="#0D9488" />
          </View>
          <Text className="text-xs text-gray-400 ml-2">
            {formatSessionDate(session.completedAt)}
          </Text>
        </View>
        <Text className="text-sm text-gray-900 mb-1" numberOfLines={2}>
          {itemPreview}
          {moreCount > 0 && ` +${moreCount} more`}
        </Text>
        <Text className="text-xs text-gray-500">
          {session.itemCount} items
        </Text>
      </Pressable>
    </Animated.View>
  );
}

function formatQuantity(quantity?: number, unit?: MeasurementUnit): string {
  if (!quantity) return '';
  const unitLabel = UNITS.find((u) => u.value === unit)?.label ?? unit ?? '';
  return `${quantity} ${unitLabel}`.trim();
}

interface QuantityModalProps {
  visible: boolean;
  item: GroceryItem | null;
  onClose: () => void;
  onSave: (quantity: number | undefined, unit?: MeasurementUnit) => void;
}

// ============================================
// SAVE TEMPLATE MODAL
// ============================================

interface SaveListModalProps {
  visible: boolean;
  onClose: () => void;
  onSave: (name: string) => void;
}

function SaveListModal({ visible, onClose, onSave }: SaveListModalProps) {
  const { t } = useTranslation();
  const [listName, setListName] = useState('');

  const handleSaveNew = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const name =
      listName.trim() ||
      `${t('myList')} ${new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`;
    onSave(name);
    setListName('');
    onClose();
  };

  const handleClose = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setListName('');
    onClose();
  };

  const handleInputFocus = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 12 : 0}
      >
        <Pressable className="flex-1 bg-black/50 justify-end" onPress={handleClose}>
          <Pressable
            className="bg-white rounded-t-3xl p-6 pb-10"
            onPress={(e) => e.stopPropagation()}
          >
            <View className="flex-row items-center justify-between mb-6">
              <Text className="text-lg font-semibold text-gray-900">
                {t('saveAsTemplate')}
              </Text>
              <Pressable onPress={handleClose} className="p-1">
                <X size={24} color="#9CA3AF" />
              </Pressable>
            </View>

            <View className="mb-6">
              <Text className="text-sm font-medium text-gray-600 mb-2">
                {t('templateName')}
              </Text>
              <TextInput
                value={listName}
                onChangeText={setListName}
                onFocus={handleInputFocus}
                placeholder={`${t('myList')} ${new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`}
                placeholderTextColor="#9CA3AF"
                className="bg-gray-100 rounded-xl px-4 py-3.5 text-base text-gray-900"
                returnKeyType="done"
                onSubmitEditing={handleSaveNew}
                blurOnSubmit
              />
            </View>

            <Pressable
              onPress={handleSaveNew}
              className="py-3.5 rounded-xl bg-teal-500 active:bg-teal-600 flex-row items-center justify-center"
            >
              <Save size={18} color="white" />
              <Text className="text-center text-base font-medium text-white ml-2">
                {t('saveTemplate')}
              </Text>
            </Pressable>

            <Text className="text-xs text-gray-400 text-center mt-4">
              {t('findTemplatesHint')}
            </Text>
          </Pressable>
        </Pressable>
      </KeyboardAvoidingView>
    </Modal>
  );
}

function QuantityModal({ visible, item, onClose, onSave }: QuantityModalProps) {
  const { t } = useTranslation();
  const [quantity, setQuantity] = useState<string>('');
  const [selectedUnit, setSelectedUnit] = useState<MeasurementUnit>('pcs');

  React.useEffect(() => {
    if (item) {
      setQuantity(item.quantity?.toString() ?? '');
      setSelectedUnit(item.unit ?? 'pcs');
    }
  }, [item]);

  const handleSave = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const qty = quantity ? parseInt(quantity, 10) : undefined;
    onSave(qty, qty ? selectedUnit : undefined);
    onClose();
  };

  const handleClear = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onSave(undefined, undefined);
    onClose();
  };

  const handleClose = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onClose();
  };

  const handleInputFocus = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const adjustQuantity = (delta: number) => {
    const current = parseInt(quantity, 10) || 0;
    const newValue = Math.max(0, current + delta);
    setQuantity(newValue > 0 ? newValue.toString() : '');
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <Pressable
        className="flex-1 bg-black/50 justify-end"
        onPress={handleClose}
      >
        <Pressable
          className="bg-white rounded-t-3xl p-6 pb-10"
          onPress={(e) => e.stopPropagation()}
        >
          <View className="flex-row items-center justify-between mb-6">
            <Text className="text-lg font-semibold text-gray-900">
              {t('setQuantity')}
            </Text>
            <Pressable onPress={handleClose} className="p-1">
              <X size={24} color="#9CA3AF" />
            </Pressable>
          </View>

          {item && (
            <Text className="text-base text-gray-600 mb-6">{item.name}</Text>
          )}

          {/* Quantity stepper */}
          <View className="flex-row items-center justify-center mb-6">
            <Pressable
              onPress={() => adjustQuantity(-1)}
              className="w-12 h-12 rounded-full bg-gray-100 items-center justify-center active:bg-gray-200"
            >
              <Minus size={20} color="#374151" />
            </Pressable>

            <TextInput
              value={quantity}
              onChangeText={setQuantity}
              onFocus={handleInputFocus}
              keyboardType="number-pad"
              placeholder="0"
              placeholderTextColor="#9CA3AF"
              className="w-24 text-center text-3xl font-semibold text-gray-900 mx-4"
            />

            <Pressable
              onPress={() => adjustQuantity(1)}
              className="w-12 h-12 rounded-full bg-gray-100 items-center justify-center active:bg-gray-200"
            >
              <Plus size={20} color="#374151" />
            </Pressable>
          </View>

          {/* Unit selector */}
          <View className="flex-row justify-center mb-8">
            {UNITS.map((unit) => (
              <Pressable
                key={unit.value}
                onPress={() => {
                  setSelectedUnit(unit.value);
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                }}
                className={cn(
                  'px-4 py-2 rounded-full mx-1',
                  selectedUnit === unit.value
                    ? 'bg-teal-500'
                    : 'bg-gray-100'
                )}
              >
                <Text
                  className={cn(
                    'text-sm font-medium',
                    selectedUnit === unit.value ? 'text-white' : 'text-gray-600'
                  )}
                >
                  {unit.label}
                </Text>
              </Pressable>
            ))}
          </View>

          {/* Action buttons */}
          <View className="flex-row gap-3">
            <Pressable
              onPress={handleClear}
              className="flex-1 py-3.5 rounded-xl bg-gray-100 active:bg-gray-200"
            >
              <Text className="text-center text-base font-medium text-gray-600">
                Clear
              </Text>
            </Pressable>
            <Pressable
              onPress={handleSave}
              className="flex-1 py-3.5 rounded-xl bg-teal-500 active:bg-teal-600"
            >
              <Text className="text-center text-base font-medium text-white">
                Save
              </Text>
            </Pressable>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

interface GroceryItemRowProps {
  item: GroceryItem;
  onToggle: () => void;
  onDelete: () => void;
  onQuantityPress: () => void;
}

function GroceryItemRow({ item, onToggle, onDelete, onQuantityPress }: GroceryItemRowProps) {
  const translateX = useSharedValue(0);
  const rowHeight = useSharedValue(56);
  const rowOpacity = useSharedValue(1);

  const handleToggle = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onToggle();
  }, [onToggle]);

  const handleDelete = useCallback(() => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    rowHeight.value = withTiming(0, { duration: 200 });
    rowOpacity.value = withTiming(0, { duration: 200 }, () => {
      runOnJS(onDelete)();
    });
  }, [onDelete, rowHeight, rowOpacity]);

  // Swipe right to check, swipe left to delete
  const panGesture = Gesture.Pan()
    .activeOffsetX([-15, 15])
    .onUpdate((e) => {
      translateX.value = e.translationX;
    })
    .onEnd((e) => {
      if (e.translationX > 80) {
        // Swipe right - check off
        translateX.value = withSpring(0);
        runOnJS(handleToggle)();
      } else if (e.translationX < -80) {
        // Swipe left - delete
        translateX.value = withTiming(-400, { duration: 200 });
        runOnJS(handleDelete)();
      } else {
        translateX.value = withSpring(0);
      }
    });

  const tapGesture = Gesture.Tap().onEnd(() => {
    runOnJS(handleToggle)();
  });

  const animatedRowStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  const containerStyle = useAnimatedStyle(() => ({
    height: rowHeight.value,
    opacity: rowOpacity.value,
    overflow: 'hidden',
  }));

  // Background indicators for swipe actions
  const leftIndicatorStyle = useAnimatedStyle(() => ({
    opacity: translateX.value > 30 ? withTiming(1) : withTiming(0),
  }));

  const rightIndicatorStyle = useAnimatedStyle(() => ({
    opacity: translateX.value < -30 ? withTiming(1) : withTiming(0),
  }));

  const quantityText = formatQuantity(item.quantity, item.unit);

  return (
    <Animated.View style={containerStyle}>
      {/* Swipe action backgrounds */}
      <View className="absolute inset-0 flex-row">
        {/* Left - Check */}
        <Animated.View
          style={leftIndicatorStyle}
          className="flex-1 bg-teal-500 justify-center pl-5"
        >
          <Check size={22} color="white" strokeWidth={2.5} />
        </Animated.View>
        {/* Right - Delete */}
        <Animated.View
          style={rightIndicatorStyle}
          className="flex-1 bg-red-500 justify-center items-end pr-5"
        >
          <Text className="text-white font-medium">Delete</Text>
        </Animated.View>
      </View>

      {/* Main row */}
      <Animated.View
        style={animatedRowStyle}
        className="flex-row items-center bg-white h-14 px-4"
      >
        {/* Swipeable area */}
        <GestureDetector gesture={Gesture.Race(panGesture, tapGesture)}>
          <View className="flex-row items-center flex-1">
            {/* Drag handle (visual only for now) */}
            <View className="mr-2 opacity-30">
              <GripVertical size={16} color="#9CA3AF" />
            </View>

            {/* Checkbox */}
            <View
              className={cn(
                'w-[22px] h-[22px] rounded-full border-2 items-center justify-center mr-3',
                item.isChecked
                  ? 'bg-teal-500 border-teal-500'
                  : 'border-gray-300 bg-transparent'
              )}
            >
              {item.isChecked && <Check size={14} color="white" strokeWidth={3} />}
            </View>

            {/* Item name */}
            <Text
              className={cn(
                'flex-1 text-base',
                item.isChecked ? 'text-gray-400 line-through' : 'text-gray-900'
              )}
              numberOfLines={1}
            >
              {item.name}
            </Text>
          </View>
        </GestureDetector>

        {/* Quantity badge - outside gesture detector */}
        <Pressable
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            onQuantityPress();
          }}
          className={cn(
            'px-3 py-1.5 rounded-full ml-2',
            quantityText ? 'bg-teal-50' : 'bg-gray-100'
          )}
        >
          <Text
            className={cn(
              'text-sm font-medium',
              quantityText ? 'text-teal-700' : 'text-gray-400'
            )}
          >
            {quantityText || 'qty'}
          </Text>
        </Pressable>
      </Animated.View>
    </Animated.View>
  );
}

export default function GroceryListScreen() {
  const insets = useSafeAreaInsets();
  const { t, isRTL } = useTranslation();
  const [inputValue, setInputValue] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const [quantityModalItem, setQuantityModalItem] = useState<GroceryItem | null>(null);
  const [saveModalVisible, setSaveModalVisible] = useState(false);
  const inputRef = useRef<TextInput>(null);

  const currentList = useGroceryStore((s) => s.currentList);
  const shoppingSessions = useGroceryStore((s) => s.shoppingSessions);
  const templates = useGroceryStore((s) => s.templates);
  const addItem = useGroceryStore((s) => s.addItem);
  const removeItem = useGroceryStore((s) => s.removeItem);
  const toggleItem = useGroceryStore((s) => s.toggleItem);
  const updateItemQuantity = useGroceryStore((s) => s.updateItemQuantity);
  const clearChecked = useGroceryStore((s) => s.clearChecked);
  const saveShoppingSession = useGroceryStore((s) => s.saveShoppingSession);
  const saveCurrentListAsTemplate = useGroceryStore((s) => s.saveCurrentListAsTemplate);
  const applyShoppingSession = useGroceryStore((s) => s.applyShoppingSession);
  const applyTemplate = useGroceryStore((s) => s.applyTemplate);

  // Get recent sessions (up to 5)
  const recentSessions = useMemo(() => {
    return shoppingSessions.slice(0, 5);
  }, [shoppingSessions]);

  // Sort items by sortOrder
  const sortedList = useMemo(() => {
    return [...currentList].sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
  }, [currentList]);

  const { uncheckedItems, checkedItems } = useMemo(() => {
    const unchecked = sortedList.filter((item) => !item.isChecked);
    const checked = sortedList.filter((item) => item.isChecked);
    return { uncheckedItems: unchecked, checkedItems: checked };
  }, [sortedList]);

  const handleAddItem = useCallback(() => {
    if (inputValue.trim()) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      addItem(inputValue.trim());
      setInputValue('');
    }
  }, [inputValue, addItem]);

  const handleSelectItem = useCallback(
    (name: string) => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      addItem(name);
      setInputValue('');
    },
    [addItem]
  );

  const handleClearChecked = useCallback(() => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    // Save the checked items as a shopping session before clearing
    saveShoppingSession();
    clearChecked();
  }, [clearChecked, saveShoppingSession]);

  const handleApplySession = useCallback(
    (sessionId: string) => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      applyShoppingSession(sessionId);
    },
    [applyShoppingSession]
  );

  const handleApplyTemplate = useCallback(
    (templateId: string) => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      applyTemplate(templateId);
    },
    [applyTemplate]
  );

  const handleSaveList = useCallback(
    (name: string) => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      const templateName = name.trim() || `My List ${new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`;
      saveCurrentListAsTemplate(templateName);
    },
    [saveCurrentListAsTemplate]
  );

  const handleOpenSaveModal = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSaveModalVisible(true);
  }, []);

  const handleFocus = useCallback(() => {
    setIsFocused(true);
  }, []);

  const handleBlur = useCallback(() => {
    setTimeout(() => setIsFocused(false), 150);
  }, []);

  const handleQuantitySave = useCallback(
    (quantity: number | undefined, unit?: MeasurementUnit) => {
      if (quantityModalItem) {
        updateItemQuantity(quantityModalItem.id, quantity, unit);
      }
    },
    [quantityModalItem, updateItemQuantity]
  );

  const totalItems = currentList.length;
  const checkedCount = checkedItems.length;

  return (
    <View className="flex-1 bg-gray-50" style={{ direction: isRTL ? 'rtl' : 'ltr' }}>
      {/* Header */}
      <View
        style={{ paddingTop: insets.top + 8 }}
        className="px-5 pb-3 bg-gray-50"
      >
        <View className="flex-row items-center justify-between">
          <View className="flex-row items-center">
            <Image
              source={require('../../../public/untitled-design--1-.png')}
              style={{ width: 36, height: 36 }}
              resizeMode="contain"
            />
            <View className="ml-2">
              <Text className="text-xl font-bold text-gray-900">{t('appName')}</Text>
              <Text className="text-xs text-gray-500">
                {totalItems === 0
                  ? t('noItems')
                  : `${totalItems - checkedCount} ${t('remaining')}`}
              </Text>
            </View>
          </View>
          {totalItems > 0 && (
            <Animated.View entering={FadeIn.duration(200)}>
              <Pressable
                onPress={handleOpenSaveModal}
                className="flex-row items-center bg-teal-500 px-4 py-2.5 rounded-xl active:bg-teal-600"
              >
                <Save size={16} color="white" />
                <Text className="text-white font-medium ml-1.5">{t('save')}</Text>
              </Pressable>
            </Animated.View>
          )}
        </View>
      </View>

      {/* Input area at top */}
      <View className="px-5 pb-4 bg-gray-50">
        <GroceryAutocomplete
          value={inputValue}
          onChangeText={setInputValue}
          onSelectItem={handleSelectItem}
          onSubmit={handleAddItem}
          isFocused={isFocused}
          onFocus={handleFocus}
          onBlur={handleBlur}
          inputRef={inputRef}
        />
      </View>

      {/* List */}
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingBottom: insets.bottom + 100 }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        onScrollBeginDrag={() => Keyboard.dismiss()}
      >
        {/* Recent Shopping Sessions */}
        {recentSessions.length > 0 && totalItems === 0 && !isFocused && (
          <View className="mb-6">
            <View className="flex-row items-center px-5 mb-3">
              <Clock size={16} color="#0D9488" />
              <Text className="text-sm font-semibold text-teal-700 ml-2">
                {t('recentLists')}
              </Text>
            </View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingHorizontal: 20 }}
              style={{ flexGrow: 0 }}
            >
              {recentSessions.map((session, index) => (
                <RecentSessionCard
                  key={session.id}
                  session={session}
                  onApply={() => handleApplySession(session.id)}
                  index={index}
                />
              ))}
            </ScrollView>
          </View>
        )}

        {/* Saved Templates */}
        {templates.length > 0 && totalItems === 0 && !isFocused && (
          <View className="mb-6">
            <View className="flex-row items-center px-5 mb-3">
              <FileText size={16} color="#0D9488" />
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
                <Animated.View
                  key={template.id}
                  entering={FadeInRight.delay(index * 80).duration(300)}
                >
                  <Pressable
                    onPress={() => handleApplyTemplate(template.id)}
                    className="bg-white rounded-2xl p-4 mr-3 w-44 border border-gray-100 active:bg-gray-50"
                  >
                    <View className="w-10 h-10 rounded-xl bg-teal-50 items-center justify-center mb-3">
                      <FileText size={20} color="#0D9488" />
                    </View>
                    <Text className="text-base font-medium text-gray-900 mb-1" numberOfLines={1}>
                      {template.name}
                    </Text>
                    <Text className="text-xs text-gray-500">
                      {template.itemNames.length} {t('items')}
                    </Text>
                  </Pressable>
                </Animated.View>
              ))}
            </ScrollView>
          </View>
        )}

        {/* Unchecked items */}
        {uncheckedItems.length > 0 && (
          <View className="bg-white mx-4 rounded-xl overflow-hidden shadow-sm">
            {uncheckedItems.map((item, index) => (
              <View key={item.id}>
                <GroceryItemRow
                  item={item}
                  onToggle={() => toggleItem(item.id)}
                  onDelete={() => removeItem(item.id)}
                  onQuantityPress={() => setQuantityModalItem(item)}
                />
                {index < uncheckedItems.length - 1 && (
                  <View className="h-px bg-gray-100 ml-12" />
                )}
              </View>
            ))}
          </View>
        )}

        {/* Checked items */}
        {checkedItems.length > 0 && (
          <View className="mt-6">
            <View className="flex-row items-center justify-between px-5 mb-2">
              <Text className="text-xs font-medium text-gray-400 uppercase tracking-wider">
                {t('completed')} ({checkedItems.length})
              </Text>
              <Pressable
                onPress={handleClearChecked}
                className="active:opacity-50"
              >
                <Text className="text-xs font-medium text-teal-600">
                  {t('clear')}
                </Text>
              </Pressable>
            </View>
            <View className="bg-white mx-4 rounded-xl overflow-hidden shadow-sm">
              {checkedItems.map((item, index) => (
                <View key={item.id}>
                  <GroceryItemRow
                    item={item}
                    onToggle={() => toggleItem(item.id)}
                    onDelete={() => removeItem(item.id)}
                    onQuantityPress={() => setQuantityModalItem(item)}
                  />
                  {index < checkedItems.length - 1 && (
                    <View className="h-px bg-gray-100 ml-12" />
                  )}
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Empty state */}
        {totalItems === 0 && !isFocused && (
          <Animated.View
            entering={FadeIn.delay(300)}
            className="items-center justify-center py-24 px-8"
          >
            <Text className="text-gray-400 text-base text-center leading-6">
              {t('emptyListTitle')}
            </Text>
            <Text className="text-gray-400 text-base text-center leading-6 mt-1">
              {t('emptyListSubtitle')}
            </Text>
          </Animated.View>
        )}
      </ScrollView>

      {/* Quantity Modal */}
      <QuantityModal
        visible={quantityModalItem !== null}
        item={quantityModalItem}
        onClose={() => setQuantityModalItem(null)}
        onSave={handleQuantitySave}
      />

      {/* Save List Modal */}
      <SaveListModal
        visible={saveModalVisible}
        onClose={() => setSaveModalVisible(false)}
        onSave={handleSaveList}
      />
    </View>
  );
}
