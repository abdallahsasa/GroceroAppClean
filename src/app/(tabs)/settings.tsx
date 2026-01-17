import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  Pressable,
  ScrollView,
  Switch,
  Modal,
  TextInput,
  Image,
} from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import {
  Bell,
  Users,
  ShoppingCart,
  Leaf,
  ChevronRight,
  X,
  Save,
  Trash2,
  FileText,
  Globe,
  Check,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  useGroceryStore,
  HouseholdSize,
  ShoppingFrequency,
  DietPreference,
  ListTemplate,
} from '@/lib/groceryStore';
import { useTranslation, LANGUAGES, Language } from '@/lib/i18n';
import { cn } from '@/lib/cn';

// ============================================
// SETTING ROW COMPONENT
// ============================================

interface SettingRowProps {
  icon: React.ReactNode;
  title: string;
  subtitle?: string;
  value?: string;
  onPress?: () => void;
  rightElement?: React.ReactNode;
  isLast?: boolean;
}

function SettingRow({
  icon,
  title,
  subtitle,
  value,
  onPress,
  rightElement,
  isLast,
}: SettingRowProps) {
  const handlePress = () => {
    if (onPress) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      onPress();
    }
  };

  return (
    <Pressable
      onPress={handlePress}
      disabled={!onPress}
      className={cn(
        'flex-row items-center py-3.5 px-4',
        !isLast && 'border-b border-gray-100',
        onPress && 'active:bg-gray-50'
      )}
    >
      <View className="w-8 h-8 rounded-lg bg-gray-100 items-center justify-center mr-3">
        {icon}
      </View>
      <View className="flex-1">
        <Text className="text-base text-gray-900">{title}</Text>
        {subtitle && (
          <Text className="text-sm text-gray-400 mt-0.5">{subtitle}</Text>
        )}
      </View>
      {rightElement}
      {value && !rightElement && (
        <Text className="text-sm text-gray-500 mr-2">{value}</Text>
      )}
      {onPress && !rightElement && (
        <ChevronRight size={18} color="#9CA3AF" />
      )}
    </Pressable>
  );
}

// ============================================
// SELECTION MODAL
// ============================================

interface SelectionModalProps<T extends string> {
  visible: boolean;
  title: string;
  options: { value: T; label: string; description?: string }[];
  selectedValue?: T;
  onSelect: (value: T) => void;
  onClose: () => void;
}

function SelectionModal<T extends string>({
  visible,
  title,
  options,
  selectedValue,
  onSelect,
  onClose,
}: SelectionModalProps<T>) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <Pressable
        className="flex-1 bg-black/50 justify-end"
        onPress={onClose}
      >
        <Pressable
          className="bg-white rounded-t-3xl"
          onPress={(e) => e.stopPropagation()}
        >
          <View className="flex-row items-center justify-between p-6 pb-4 border-b border-gray-100">
            <Text className="text-lg font-semibold text-gray-900">{title}</Text>
            <Pressable onPress={onClose} className="p-1">
              <X size={24} color="#9CA3AF" />
            </Pressable>
          </View>

          <View className="p-4">
            {options.map((option) => (
              <Pressable
                key={option.value}
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  onSelect(option.value);
                  onClose();
                }}
                className={cn(
                  'py-4 px-4 rounded-xl mb-2',
                  selectedValue === option.value
                    ? 'bg-teal-50 border border-teal-200'
                    : 'bg-gray-50 active:bg-gray-100'
                )}
              >
                <Text
                  className={cn(
                    'text-base font-medium',
                    selectedValue === option.value
                      ? 'text-teal-700'
                      : 'text-gray-900'
                  )}
                >
                  {option.label}
                </Text>
                {option.description && (
                  <Text className="text-sm text-gray-500 mt-0.5">
                    {option.description}
                  </Text>
                )}
              </Pressable>
            ))}
          </View>

          <View className="h-8" />
        </Pressable>
      </Pressable>
    </Modal>
  );
}

// ============================================
// LANGUAGE MODAL
// ============================================

interface LanguageModalProps {
  visible: boolean;
  currentLanguage: Language;
  onSelect: (lang: Language) => void;
  onClose: () => void;
}

function LanguageModal({ visible, currentLanguage, onSelect, onClose }: LanguageModalProps) {
  const { t } = useTranslation();

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <Pressable
        className="flex-1 bg-black/50 justify-end"
        onPress={onClose}
      >
        <Pressable
          className="bg-white rounded-t-3xl"
          onPress={(e) => e.stopPropagation()}
        >
          <View className="flex-row items-center justify-between p-6 pb-4 border-b border-gray-100">
            <Text className="text-lg font-semibold text-gray-900">{t('language')}</Text>
            <Pressable onPress={onClose} className="p-1">
              <X size={24} color="#9CA3AF" />
            </Pressable>
          </View>

          <View className="p-4">
            {LANGUAGES.map((lang) => (
              <Pressable
                key={lang.code}
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  onSelect(lang.code);
                  onClose();
                }}
                className={cn(
                  'flex-row items-center py-4 px-4 rounded-xl mb-2',
                  currentLanguage === lang.code
                    ? 'bg-teal-50 border border-teal-200'
                    : 'bg-gray-50 active:bg-gray-100'
                )}
              >
                <View className="flex-1">
                  <Text
                    className={cn(
                      'text-base font-medium',
                      currentLanguage === lang.code
                        ? 'text-teal-700'
                        : 'text-gray-900'
                    )}
                  >
                    {lang.nativeName}
                  </Text>
                  <Text className="text-sm text-gray-500 mt-0.5">
                    {lang.name}
                  </Text>
                </View>
                {currentLanguage === lang.code && (
                  <Check size={20} color="#0D9488" />
                )}
              </Pressable>
            ))}
          </View>

          <View className="h-8" />
        </Pressable>
      </Pressable>
    </Modal>
  );
}

// ============================================
// SAVE TEMPLATE MODAL
// ============================================

interface SaveTemplateModalProps {
  visible: boolean;
  onClose: () => void;
  onSave: (name: string) => void;
}

function SaveTemplateModal({ visible, onClose, onSave }: SaveTemplateModalProps) {
  const { t } = useTranslation();
  const [name, setName] = useState('');

  const handleSave = () => {
    if (name.trim()) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      onSave(name.trim());
      setName('');
      onClose();
    }
  };

  const handleFocus = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const handleCancel = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <Pressable
        className="flex-1 bg-black/50 justify-center px-6"
        onPress={onClose}
      >
        <Pressable
          className="bg-white rounded-2xl p-6"
          onPress={(e) => e.stopPropagation()}
        >
          <Text className="text-lg font-semibold text-gray-900 mb-4">
            {t('saveAsTemplate')}
          </Text>
          <Text className="text-sm text-gray-500 mb-4">
            {t('findTemplatesHint')}
          </Text>

          <TextInput
            value={name}
            onChangeText={setName}
            onFocus={handleFocus}
            placeholder={t('templateName')}
            placeholderTextColor="#9CA3AF"
            className="bg-gray-100 rounded-xl px-4 py-3.5 text-base text-gray-900 mb-4"
            autoFocus
          />

          <View className="flex-row gap-3">
            <Pressable
              onPress={handleCancel}
              className="flex-1 py-3.5 rounded-xl bg-gray-100 active:bg-gray-200"
            >
              <Text className="text-center text-base font-medium text-gray-600">
                {t('cancel')}
              </Text>
            </Pressable>
            <Pressable
              onPress={handleSave}
              disabled={!name.trim()}
              className={cn(
                'flex-1 py-3.5 rounded-xl',
                name.trim()
                  ? 'bg-teal-500 active:bg-teal-600'
                  : 'bg-gray-200'
              )}
            >
              <Text
                className={cn(
                  'text-center text-base font-medium',
                  name.trim() ? 'text-white' : 'text-gray-400'
                )}
              >
                {t('save')}
              </Text>
            </Pressable>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

// ============================================
// MY TEMPLATES MODAL
// ============================================

interface MyTemplatesModalProps {
  visible: boolean;
  templates: ListTemplate[];
  onClose: () => void;
  onDelete: (id: string) => void;
}

function MyTemplatesModal({ visible, templates, onClose, onDelete }: MyTemplatesModalProps) {
  const { t } = useTranslation();
  const userTemplates = templates.filter((t) => !t.isBuiltIn);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View className="flex-1 bg-black/50 justify-end">
        <View className="bg-white rounded-t-3xl max-h-[70%]">
          <View className="flex-row items-center justify-between p-6 pb-4 border-b border-gray-100">
            <Text className="text-lg font-semibold text-gray-900">
              {t('myTemplates')}
            </Text>
            <Pressable onPress={onClose} className="p-1">
              <X size={24} color="#9CA3AF" />
            </Pressable>
          </View>

          <ScrollView className="p-4" showsVerticalScrollIndicator={false}>
            {userTemplates.length === 0 ? (
              <View className="py-12 items-center">
                <FileText size={40} color="#D1D5DB" />
                <Text className="text-gray-400 text-base mt-4">
                  {t('noHistory')}
                </Text>
              </View>
            ) : (
              userTemplates.map((template) => (
                <View
                  key={template.id}
                  className="flex-row items-center py-4 border-b border-gray-100"
                >
                  <View className="flex-1">
                    <Text className="text-base font-medium text-gray-900">
                      {template.name}
                    </Text>
                    <Text className="text-sm text-gray-500 mt-0.5">
                      {template.itemNames.length} {t('items')}
                    </Text>
                  </View>
                  <Pressable
                    onPress={() => {
                      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
                      onDelete(template.id);
                    }}
                    className="p-2 active:opacity-50"
                  >
                    <Trash2 size={20} color="#EF4444" />
                  </Pressable>
                </View>
              ))
            )}
          </ScrollView>

          <View className="h-8" />
        </View>
      </View>
    </Modal>
  );
}

// ============================================
// MAIN SETTINGS SCREEN
// ============================================

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const { t, language, setLanguage, isRTL } = useTranslation();

  // Modal states
  const [showHouseholdModal, setShowHouseholdModal] = useState(false);
  const [showFrequencyModal, setShowFrequencyModal] = useState(false);
  const [showDietModal, setShowDietModal] = useState(false);
  const [showLanguageModal, setShowLanguageModal] = useState(false);
  const [showSaveTemplateModal, setShowSaveTemplateModal] = useState(false);
  const [showMyTemplatesModal, setShowMyTemplatesModal] = useState(false);

  // Store
  const preferences = useGroceryStore((s) => s.preferences);
  const reminderSettings = useGroceryStore((s) => s.reminderSettings);
  const templates = useGroceryStore((s) => s.templates);
  const currentList = useGroceryStore((s) => s.currentList);
  const updatePreferences = useGroceryStore((s) => s.updatePreferences);
  const updateReminderSettings = useGroceryStore((s) => s.updateReminderSettings);
  const saveCurrentListAsTemplate = useGroceryStore((s) => s.saveCurrentListAsTemplate);
  const deleteTemplate = useGroceryStore((s) => s.deleteTemplate);

  const handleToggleReminders = useCallback(
    (value: boolean) => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      updateReminderSettings({ enabled: value });
    },
    [updateReminderSettings]
  );

  const handleSaveTemplate = useCallback(
    (name: string) => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      saveCurrentListAsTemplate(name);
    },
    [saveCurrentListAsTemplate]
  );

  const householdLabel = preferences.householdSize
    ? t(preferences.householdSize === '1' ? 'justMe' : preferences.householdSize === '2' ? 'twoPeople' : 'family')
    : '-';

  const frequencyLabel = preferences.shoppingFrequency
    ? t(preferences.shoppingFrequency === 'weekly' ? 'weekly' : 'twiceAWeek')
    : '-';

  const dietLabel = preferences.dietPreference
    ? t(preferences.dietPreference === 'normal' ? 'normal' : preferences.dietPreference === 'vegetarian' ? 'vegetarian' : 'noPork')
    : '-';

  const currentLangName = LANGUAGES.find((l) => l.code === language)?.nativeName ?? 'English';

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
          <Text className="text-2xl font-bold text-gray-900 ml-2">{t('settings')}</Text>
        </View>
      </View>

      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingBottom: insets.bottom + 100 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Language Section */}
        <Animated.View entering={FadeInDown.delay(50).duration(300)} className="mb-6">
          <Text className="text-xs font-medium text-gray-400 uppercase tracking-wider px-5 mb-2">
            {t('language')}
          </Text>
          <View className="bg-white mx-4 rounded-xl overflow-hidden">
            <SettingRow
              icon={<Globe size={18} color="#0D9488" />}
              title={t('language')}
              value={currentLangName}
              onPress={() => setShowLanguageModal(true)}
              isLast
            />
          </View>
        </Animated.View>

        {/* Reminders Section */}
        <Animated.View entering={FadeInDown.delay(100).duration(300)} className="mb-6">
          <Text className="text-xs font-medium text-gray-400 uppercase tracking-wider px-5 mb-2">
            {t('groceryReminders')}
          </Text>
          <View className="bg-white mx-4 rounded-xl overflow-hidden">
            <SettingRow
              icon={<Bell size={18} color="#0D9488" />}
              title={t('groceryReminders')}
              rightElement={
                <Switch
                  value={reminderSettings.enabled}
                  onValueChange={handleToggleReminders}
                  trackColor={{ false: '#E5E7EB', true: '#99F6E4' }}
                  thumbColor={reminderSettings.enabled ? '#0D9488' : '#FFFFFF'}
                />
              }
              isLast
            />
          </View>
        </Animated.View>

        {/* Preferences Section */}
        <Animated.View entering={FadeInDown.delay(150).duration(300)} className="mb-6">
          <Text className="text-xs font-medium text-gray-400 uppercase tracking-wider px-5 mb-2">
            {t('preferences')}
          </Text>
          <View className="bg-white mx-4 rounded-xl overflow-hidden">
            <SettingRow
              icon={<Users size={18} color="#6B7280" />}
              title={t('householdSize')}
              value={householdLabel}
              onPress={() => setShowHouseholdModal(true)}
            />
            <SettingRow
              icon={<ShoppingCart size={18} color="#6B7280" />}
              title={t('shoppingFrequency')}
              value={frequencyLabel}
              onPress={() => setShowFrequencyModal(true)}
            />
            <SettingRow
              icon={<Leaf size={18} color="#6B7280" />}
              title={t('dietPreference')}
              value={dietLabel}
              onPress={() => setShowDietModal(true)}
              isLast
            />
          </View>
        </Animated.View>

        {/* Templates Section */}
        <Animated.View entering={FadeInDown.delay(200).duration(300)} className="mb-6">
          <Text className="text-xs font-medium text-gray-400 uppercase tracking-wider px-5 mb-2">
            {t('templates')}
          </Text>
          <View className="bg-white mx-4 rounded-xl overflow-hidden">
            <SettingRow
              icon={<Save size={18} color="#0D9488" />}
              title={t('saveCurrentList')}
              subtitle={`${currentList.length} ${t('items')}`}
              onPress={() => {
                if (currentList.length > 0) {
                  setShowSaveTemplateModal(true);
                }
              }}
            />
            <SettingRow
              icon={<FileText size={18} color="#6B7280" />}
              title={t('manageTemplates')}
              value={`${templates.filter((t) => !t.isBuiltIn).length}`}
              onPress={() => setShowMyTemplatesModal(true)}
              isLast
            />
          </View>
        </Animated.View>
      </ScrollView>

      {/* Modals */}
      <LanguageModal
        visible={showLanguageModal}
        currentLanguage={language}
        onSelect={setLanguage}
        onClose={() => setShowLanguageModal(false)}
      />

      <SelectionModal<HouseholdSize>
        visible={showHouseholdModal}
        title={t('householdSize')}
        options={[
          { value: '1', label: t('justMe') },
          { value: '2', label: t('twoPeople') },
          { value: 'family', label: t('family') },
        ]}
        selectedValue={preferences.householdSize}
        onSelect={(value) => updatePreferences({ householdSize: value })}
        onClose={() => setShowHouseholdModal(false)}
      />

      <SelectionModal<ShoppingFrequency>
        visible={showFrequencyModal}
        title={t('shoppingFrequency')}
        options={[
          { value: 'weekly', label: t('weekly') },
          { value: 'twice-a-week', label: t('twiceAWeek') },
        ]}
        selectedValue={preferences.shoppingFrequency}
        onSelect={(value) => updatePreferences({ shoppingFrequency: value })}
        onClose={() => setShowFrequencyModal(false)}
      />

      <SelectionModal<DietPreference>
        visible={showDietModal}
        title={t('dietPreference')}
        options={[
          { value: 'normal', label: t('normal') },
          { value: 'vegetarian', label: t('vegetarian') },
          { value: 'no-pork', label: t('noPork') },
        ]}
        selectedValue={preferences.dietPreference}
        onSelect={(value) => updatePreferences({ dietPreference: value })}
        onClose={() => setShowDietModal(false)}
      />

      <SaveTemplateModal
        visible={showSaveTemplateModal}
        onClose={() => setShowSaveTemplateModal(false)}
        onSave={handleSaveTemplate}
      />

      <MyTemplatesModal
        visible={showMyTemplatesModal}
        templates={templates}
        onClose={() => setShowMyTemplatesModal(false)}
        onDelete={deleteTemplate}
      />
    </View>
  );
}
