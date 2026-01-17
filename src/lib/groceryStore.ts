import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

// ============================================
// TYPES
// ============================================

export type MeasurementUnit = 'pcs' | 'kg' | 'g' | 'l' | 'ml';

export type ListFrequency = 'one-time' | 'weekly' | 'monthly';

export type HouseholdSize = '1' | '2' | 'family';

export type ShoppingFrequency = 'weekly' | 'twice-a-week';

export type DietPreference = 'normal' | 'vegetarian' | 'no-pork';

export interface GroceryItem {
  id: string;
  name: string;
  category: string;
  quantity?: number;
  unit?: MeasurementUnit;
  addedAt: number;
  checkedAt?: number;
  isChecked: boolean;
  sortOrder: number;
}

export interface PurchaseHistory {
  itemName: string;
  category: string;
  purchaseDates: number[];
  averageFrequencyDays: number;
  lastPurchased: number;
}

export interface GroceryList {
  id: string;
  name: string;
  items: GroceryItem[];
  frequency: ListFrequency;
  createdAt: number;
  lastResetAt?: number;
  isTemplate?: boolean;
  sharedWith?: string[]; // For future sharing feature
}

export interface ListTemplate {
  id: string;
  name: string;
  itemNames: { name: string; quantity?: number; unit?: MeasurementUnit }[];
  isBuiltIn: boolean;
  createdAt: number;
}

export interface ReminderSettings {
  enabled: boolean;
  timeOfDay: string; // HH:MM format
  daysOfWeek: number[]; // 0 = Sunday, 6 = Saturday
}

export interface UserPreferences {
  householdSize?: HouseholdSize;
  shoppingFrequency?: ShoppingFrequency;
  dietPreference?: DietPreference;
  onboardingComplete: boolean;
}

export interface ShoppingSession {
  id: string;
  items: { name: string; quantity?: number; unit?: MeasurementUnit; category: string }[];
  completedAt: number;
  itemCount: number;
}

export interface SyncState {
  lastSyncAt: number | null;
  isSyncing: boolean;
  userId: string | null;
}

// ============================================
// STORE STATE
// ============================================

interface GroceryState {
  // Current shopping list (primary list)
  currentList: GroceryItem[];

  // All lists (for multiple lists support)
  lists: GroceryList[];
  activeListId: string | null;

  // Purchase history for smart suggestions
  purchaseHistory: Record<string, PurchaseHistory>;

  // Shopping sessions (completed shopping trips)
  shoppingSessions: ShoppingSession[];

  // Templates
  templates: ListTemplate[];

  // User preferences
  preferences: UserPreferences;

  // Reminder settings
  reminderSettings: ReminderSettings;

  // Sync state
  syncState: SyncState;

  // List Actions
  addItem: (name: string, category?: string, quantity?: number, unit?: MeasurementUnit) => void;
  removeItem: (id: string) => void;
  toggleItem: (id: string) => void;
  updateItemQuantity: (id: string, quantity: number | undefined, unit?: MeasurementUnit) => void;
  reorderItems: (items: GroceryItem[]) => void;
  clearChecked: () => void;
  clearAll: () => void;

  // Multiple Lists Actions
  createList: (name: string, frequency?: ListFrequency) => string;
  deleteList: (id: string) => void;
  setActiveList: (id: string) => void;
  updateListFrequency: (id: string, frequency: ListFrequency) => void;
  resetRecurringLists: () => void;

  // Shopping Session Actions
  saveShoppingSession: () => void;
  saveCurrentListAsSession: () => void;
  applyShoppingSession: (sessionId: string) => void;
  deleteShoppingSession: (sessionId: string) => void;
  getRecentSessions: () => ShoppingSession[];

  // Template Actions
  createTemplate: (name: string, itemNames: { name: string; quantity?: number; unit?: MeasurementUnit }[]) => void;
  deleteTemplate: (id: string) => void;
  applyTemplate: (templateId: string) => void;
  saveCurrentListAsTemplate: (name: string) => void;

  // Preferences Actions
  updatePreferences: (prefs: Partial<UserPreferences>) => void;
  updateReminderSettings: (settings: Partial<ReminderSettings>) => void;

  // Smart Features
  getSuggestions: () => PurchaseHistory[];
  getProbablyOutOf: () => PurchaseHistory[];
  addSuggestionToList: (itemName: string) => void;
  addAllSuggestions: () => void;

  // History
  getHistoryByPeriod: () => { week: PurchaseHistory[]; month: PurchaseHistory[]; older: PurchaseHistory[] };

  // Sync Actions
  setSyncState: (state: Partial<SyncState>) => void;
  syncToCloud: () => Promise<void>;
}

// ============================================
// CONSTANTS
// ============================================

const CATEGORIES: Record<string, string> = {
  milk: 'Dairy',
  eggs: 'Dairy',
  cheese: 'Dairy',
  yogurt: 'Dairy',
  butter: 'Dairy',
  cream: 'Dairy',
  bread: 'Bakery',
  bagels: 'Bakery',
  muffins: 'Bakery',
  croissants: 'Bakery',
  chicken: 'Meat',
  beef: 'Meat',
  pork: 'Meat',
  fish: 'Meat',
  salmon: 'Meat',
  shrimp: 'Meat',
  bacon: 'Meat',
  apple: 'Produce',
  apples: 'Produce',
  banana: 'Produce',
  bananas: 'Produce',
  orange: 'Produce',
  oranges: 'Produce',
  lettuce: 'Produce',
  tomato: 'Produce',
  tomatoes: 'Produce',
  onion: 'Produce',
  onions: 'Produce',
  potato: 'Produce',
  potatoes: 'Produce',
  carrot: 'Produce',
  carrots: 'Produce',
  broccoli: 'Produce',
  spinach: 'Produce',
  avocado: 'Produce',
  avocados: 'Produce',
  rice: 'Pantry',
  pasta: 'Pantry',
  cereal: 'Pantry',
  oats: 'Pantry',
  flour: 'Pantry',
  sugar: 'Pantry',
  salt: 'Pantry',
  pepper: 'Pantry',
  oil: 'Pantry',
  coffee: 'Beverages',
  tea: 'Beverages',
  juice: 'Beverages',
  water: 'Beverages',
  soda: 'Beverages',
  wine: 'Beverages',
  beer: 'Beverages',
  soap: 'Household',
  shampoo: 'Household',
  detergent: 'Household',
  'toilet paper': 'Household',
  'paper towels': 'Household',
  tissues: 'Household',
};

const BUILT_IN_TEMPLATES: ListTemplate[] = [
  {
    id: 'weekly-basics',
    name: 'Weekly Basics',
    itemNames: [
      { name: 'Milk', quantity: 1, unit: 'l' },
      { name: 'Eggs', quantity: 12, unit: 'pcs' },
      { name: 'Bread', quantity: 1, unit: 'pcs' },
      { name: 'Butter', quantity: 1, unit: 'pcs' },
      { name: 'Bananas', quantity: 1, unit: 'kg' },
      { name: 'Chicken breast', quantity: 500, unit: 'g' },
      { name: 'Rice', quantity: 1, unit: 'kg' },
    ],
    isBuiltIn: true,
    createdAt: 0,
  },
  {
    id: 'solo-essentials',
    name: 'Solo Essentials',
    itemNames: [
      { name: 'Milk', quantity: 500, unit: 'ml' },
      { name: 'Eggs', quantity: 6, unit: 'pcs' },
      { name: 'Bread', quantity: 1, unit: 'pcs' },
      { name: 'Cheese', quantity: 200, unit: 'g' },
      { name: 'Yogurt', quantity: 4, unit: 'pcs' },
      { name: 'Apples', quantity: 4, unit: 'pcs' },
    ],
    isBuiltIn: true,
    createdAt: 0,
  },
  {
    id: 'family-staples',
    name: 'Family Staples',
    itemNames: [
      { name: 'Milk', quantity: 2, unit: 'l' },
      { name: 'Eggs', quantity: 18, unit: 'pcs' },
      { name: 'Bread', quantity: 2, unit: 'pcs' },
      { name: 'Butter', quantity: 1, unit: 'pcs' },
      { name: 'Cheese', quantity: 500, unit: 'g' },
      { name: 'Chicken breast', quantity: 1, unit: 'kg' },
      { name: 'Ground beef', quantity: 500, unit: 'g' },
      { name: 'Pasta', quantity: 500, unit: 'g' },
      { name: 'Rice', quantity: 2, unit: 'kg' },
      { name: 'Bananas', quantity: 1, unit: 'kg' },
      { name: 'Apples', quantity: 1, unit: 'kg' },
      { name: 'Carrots', quantity: 500, unit: 'g' },
      { name: 'Potatoes', quantity: 1, unit: 'kg' },
    ],
    isBuiltIn: true,
    createdAt: 0,
  },
];

// ============================================
// HELPERS
// ============================================

function guessCategory(name: string): string {
  const lower = name.toLowerCase().trim();
  return CATEGORIES[lower] ?? 'Other';
}

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

function calculateAverageFrequency(dates: number[]): number {
  if (dates.length < 2) return 7; // Default to weekly

  const sortedDates = [...dates].sort((a, b) => a - b);
  let totalDays = 0;

  for (let i = 1; i < sortedDates.length; i++) {
    const diffMs = sortedDates[i] - sortedDates[i - 1];
    const diffDays = diffMs / (1000 * 60 * 60 * 24);
    totalDays += diffDays;
  }

  return Math.round(totalDays / (sortedDates.length - 1));
}

function getMaxSortOrder(items: GroceryItem[]): number {
  if (items.length === 0) return 0;
  return Math.max(...items.map((item) => item.sortOrder));
}

// ============================================
// STORE
// ============================================

export const useGroceryStore = create<GroceryState>()(
  persist(
    (set, get) => ({
      currentList: [],
      lists: [],
      activeListId: null,
      purchaseHistory: {},
      shoppingSessions: [],
      templates: [...BUILT_IN_TEMPLATES],
      preferences: {
        onboardingComplete: false,
      },
      reminderSettings: {
        enabled: false,
        timeOfDay: '09:00',
        daysOfWeek: [0, 6], // Weekend by default
      },
      syncState: {
        lastSyncAt: null,
        isSyncing: false,
        userId: null,
      },

      // ============================================
      // LIST ACTIONS
      // ============================================

      addItem: (name: string, category?: string, quantity?: number, unit?: MeasurementUnit) => {
        const trimmedName = name.trim();
        if (!trimmedName) return;

        // Check if item already exists in list
        const existing = get().currentList.find(
          (item) => item.name.toLowerCase() === trimmedName.toLowerCase()
        );
        if (existing) return;

        const newItem: GroceryItem = {
          id: generateId(),
          name: trimmedName,
          category: category ?? guessCategory(trimmedName),
          quantity,
          unit,
          addedAt: Date.now(),
          isChecked: false,
          sortOrder: getMaxSortOrder(get().currentList) + 1,
        };

        set((state) => ({
          currentList: [...state.currentList, newItem],
        }));
      },

      removeItem: (id: string) => {
        set((state) => ({
          currentList: state.currentList.filter((item) => item.id !== id),
        }));
      },

      toggleItem: (id: string) => {
        const now = Date.now();

        set((state) => {
          const item = state.currentList.find((i) => i.id === id);
          if (!item) return state;

          const newIsChecked = !item.isChecked;
          const updatedList = state.currentList.map((i) =>
            i.id === id
              ? { ...i, isChecked: newIsChecked, checkedAt: newIsChecked ? now : undefined }
              : i
          );

          // Update purchase history when checking off
          let newHistory = { ...state.purchaseHistory };
          if (newIsChecked) {
            const historyKey = item.name.toLowerCase();
            const existingHistory = newHistory[historyKey];

            if (existingHistory) {
              const newDates = [...existingHistory.purchaseDates, now];
              newHistory[historyKey] = {
                ...existingHistory,
                purchaseDates: newDates,
                averageFrequencyDays: calculateAverageFrequency(newDates),
                lastPurchased: now,
              };
            } else {
              newHistory[historyKey] = {
                itemName: item.name,
                category: item.category,
                purchaseDates: [now],
                averageFrequencyDays: 7,
                lastPurchased: now,
              };
            }
          }

          return {
            currentList: updatedList,
            purchaseHistory: newHistory,
          };
        });
      },

      updateItemQuantity: (id: string, quantity: number | undefined, unit?: MeasurementUnit) => {
        set((state) => ({
          currentList: state.currentList.map((item) =>
            item.id === id ? { ...item, quantity, unit: quantity ? unit : undefined } : item
          ),
        }));
      },

      reorderItems: (items: GroceryItem[]) => {
        // Update sort orders based on new positions
        const reorderedItems = items.map((item, index) => ({
          ...item,
          sortOrder: index,
        }));
        set({ currentList: reorderedItems });
      },

      clearChecked: () => {
        set((state) => ({
          currentList: state.currentList.filter((item) => !item.isChecked),
        }));
      },

      clearAll: () => {
        set({ currentList: [] });
      },

      // ============================================
      // MULTIPLE LISTS ACTIONS
      // ============================================

      createList: (name: string, frequency: ListFrequency = 'one-time') => {
        const id = generateId();
        const newList: GroceryList = {
          id,
          name,
          items: [],
          frequency,
          createdAt: Date.now(),
        };

        set((state) => ({
          lists: [...state.lists, newList],
        }));

        return id;
      },

      deleteList: (id: string) => {
        set((state) => ({
          lists: state.lists.filter((list) => list.id !== id),
          activeListId: state.activeListId === id ? null : state.activeListId,
        }));
      },

      setActiveList: (id: string) => {
        set({ activeListId: id });
      },

      updateListFrequency: (id: string, frequency: ListFrequency) => {
        set((state) => ({
          lists: state.lists.map((list) =>
            list.id === id ? { ...list, frequency } : list
          ),
        }));
      },

      resetRecurringLists: () => {
        const now = Date.now();
        const oneWeekMs = 7 * 24 * 60 * 60 * 1000;
        const oneMonthMs = 30 * 24 * 60 * 60 * 1000;

        set((state) => ({
          lists: state.lists.map((list) => {
            const lastReset = list.lastResetAt ?? list.createdAt;
            const timeSinceReset = now - lastReset;

            if (
              (list.frequency === 'weekly' && timeSinceReset >= oneWeekMs) ||
              (list.frequency === 'monthly' && timeSinceReset >= oneMonthMs)
            ) {
              // Reset: uncheck all items
              return {
                ...list,
                lastResetAt: now,
                items: list.items.map((item) => ({
                  ...item,
                  isChecked: false,
                  checkedAt: undefined,
                })),
              };
            }
            return list;
          }),
        }));
      },

      // ============================================
      // TEMPLATE ACTIONS
      // ============================================

      createTemplate: (name: string, itemNames: { name: string; quantity?: number; unit?: MeasurementUnit }[]) => {
        const template: ListTemplate = {
          id: generateId(),
          name,
          itemNames,
          isBuiltIn: false,
          createdAt: Date.now(),
        };

        set((state) => ({
          templates: [...state.templates, template],
        }));
      },

      deleteTemplate: (id: string) => {
        set((state) => ({
          templates: state.templates.filter((t) => t.id !== id && !t.isBuiltIn),
        }));
      },

      applyTemplate: (templateId: string) => {
        const template = get().templates.find((t) => t.id === templateId);
        if (!template) return;

        const { addItem } = get();
        template.itemNames.forEach((item) => {
          addItem(item.name, undefined, item.quantity, item.unit);
        });
      },

      saveCurrentListAsTemplate: (name: string) => {
        const { currentList, createTemplate } = get();
        const itemNames = currentList.map((item) => ({
          name: item.name,
          quantity: item.quantity,
          unit: item.unit,
        }));
        createTemplate(name, itemNames);
      },

      // ============================================
      // PREFERENCES ACTIONS
      // ============================================

      updatePreferences: (prefs: Partial<UserPreferences>) => {
        set((state) => ({
          preferences: { ...state.preferences, ...prefs },
        }));
      },

      updateReminderSettings: (settings: Partial<ReminderSettings>) => {
        set((state) => ({
          reminderSettings: { ...state.reminderSettings, ...settings },
        }));
      },

      // ============================================
      // SMART FEATURES
      // ============================================

      getSuggestions: () => {
        const { purchaseHistory, currentList } = get();
        const now = Date.now();

        // Get items not already in the current list
        const currentItemNames = new Set(
          currentList.map((item) => item.name.toLowerCase())
        );

        const suggestions = Object.values(purchaseHistory)
          .filter((history) => !currentItemNames.has(history.itemName.toLowerCase()))
          .filter((history) => {
            // Suggest if it's been close to or past the average frequency
            const daysSinceLastPurchase =
              (now - history.lastPurchased) / (1000 * 60 * 60 * 24);
            return daysSinceLastPurchase >= history.averageFrequencyDays * 0.8;
          })
          .sort((a, b) => {
            // Sort by how overdue they are
            const aOverdue =
              (now - a.lastPurchased) / (1000 * 60 * 60 * 24) / a.averageFrequencyDays;
            const bOverdue =
              (now - b.lastPurchased) / (1000 * 60 * 60 * 24) / b.averageFrequencyDays;
            return bOverdue - aOverdue;
          });

        return suggestions;
      },

      getProbablyOutOf: () => {
        const { purchaseHistory, currentList } = get();
        const now = Date.now();

        const currentItemNames = new Set(
          currentList.map((item) => item.name.toLowerCase())
        );

        // Items that are overdue based on purchase frequency
        return Object.values(purchaseHistory)
          .filter((history) => !currentItemNames.has(history.itemName.toLowerCase()))
          .filter((history) => {
            const daysSinceLastPurchase =
              (now - history.lastPurchased) / (1000 * 60 * 60 * 24);
            // More than 1.2x their average frequency = probably out
            return daysSinceLastPurchase >= history.averageFrequencyDays * 1.2;
          })
          .sort((a, b) => {
            // Sort by how overdue they are
            const aOverdue =
              (now - a.lastPurchased) / (1000 * 60 * 60 * 24) / a.averageFrequencyDays;
            const bOverdue =
              (now - b.lastPurchased) / (1000 * 60 * 60 * 24) / b.averageFrequencyDays;
            return bOverdue - aOverdue;
          })
          .slice(0, 5); // Top 5 most overdue
      },

      addSuggestionToList: (itemName: string) => {
        const { purchaseHistory, addItem } = get();
        const historyKey = itemName.toLowerCase();
        const history = purchaseHistory[historyKey];

        if (history) {
          addItem(history.itemName, history.category);
        }
      },

      addAllSuggestions: () => {
        const suggestions = get().getSuggestions();
        suggestions.forEach((suggestion) => {
          get().addItem(suggestion.itemName, suggestion.category);
        });
      },

      // ============================================
      // HISTORY
      // ============================================

      getHistoryByPeriod: () => {
        const { purchaseHistory } = get();
        const now = Date.now();
        const oneWeekMs = 7 * 24 * 60 * 60 * 1000;
        const oneMonthMs = 30 * 24 * 60 * 60 * 1000;

        const allHistory = Object.values(purchaseHistory);

        const week = allHistory
          .filter((h) => now - h.lastPurchased < oneWeekMs)
          .sort((a, b) => b.lastPurchased - a.lastPurchased);

        const month = allHistory
          .filter(
            (h) =>
              now - h.lastPurchased >= oneWeekMs && now - h.lastPurchased < oneMonthMs
          )
          .sort((a, b) => b.lastPurchased - a.lastPurchased);

        const older = allHistory
          .filter((h) => now - h.lastPurchased >= oneMonthMs)
          .sort((a, b) => b.lastPurchased - a.lastPurchased);

        return { week, month, older };
      },

      // ============================================
      // SHOPPING SESSION ACTIONS
      // ============================================

      saveShoppingSession: () => {
        const { currentList } = get();
        const checkedItems = currentList.filter((item) => item.isChecked);

        if (checkedItems.length === 0) return;

        const session: ShoppingSession = {
          id: generateId(),
          items: checkedItems.map((item) => ({
            name: item.name,
            quantity: item.quantity,
            unit: item.unit,
            category: item.category,
          })),
          completedAt: Date.now(),
          itemCount: checkedItems.length,
        };

        set((state) => ({
          shoppingSessions: [session, ...state.shoppingSessions].slice(0, 10), // Keep last 10 sessions
        }));
      },

      saveCurrentListAsSession: () => {
        const { currentList } = get();

        if (currentList.length === 0) return;

        const session: ShoppingSession = {
          id: generateId(),
          items: currentList.map((item) => ({
            name: item.name,
            quantity: item.quantity,
            unit: item.unit,
            category: item.category,
          })),
          completedAt: Date.now(),
          itemCount: currentList.length,
        };

        set((state) => ({
          shoppingSessions: [session, ...state.shoppingSessions].slice(0, 10), // Keep last 10 sessions
        }));
      },

      applyShoppingSession: (sessionId: string) => {
        const { shoppingSessions, addItem } = get();
        const session = shoppingSessions.find((s) => s.id === sessionId);

        if (!session) return;

        session.items.forEach((item) => {
          addItem(item.name, item.category, item.quantity, item.unit);
        });
      },

      deleteShoppingSession: (sessionId: string) => {
        set((state) => ({
          shoppingSessions: state.shoppingSessions.filter((s) => s.id !== sessionId),
        }));
      },

      getRecentSessions: () => {
        return get().shoppingSessions.slice(0, 5);
      },

      // ============================================
      // SYNC ACTIONS
      // ============================================

      setSyncState: (newState: Partial<SyncState>) => {
        set((state) => ({
          syncState: { ...state.syncState, ...newState },
        }));
      },

      syncToCloud: async () => {
        const { syncState } = get();

        // Only sync if we have a userId (user is logged in)
        if (!syncState.userId) return;

        set((state) => ({
          syncState: { ...state.syncState, isSyncing: true },
        }));

        try {
          // TODO: Implement actual API call here
          // For now, simulate sync delay
          await new Promise((resolve) => setTimeout(resolve, 1000));

          set((state) => ({
            syncState: {
              ...state.syncState,
              isSyncing: false,
              lastSyncAt: Date.now(),
            },
          }));
        } catch {
          set((state) => ({
            syncState: { ...state.syncState, isSyncing: false },
          }));
        }
      },
    }),
    {
      name: 'grocery-storage',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        currentList: state.currentList,
        lists: state.lists,
        activeListId: state.activeListId,
        purchaseHistory: state.purchaseHistory,
        shoppingSessions: state.shoppingSessions,
        templates: state.templates.filter((t) => !t.isBuiltIn), // Only persist user templates
        preferences: state.preferences,
        reminderSettings: state.reminderSettings,
        syncState: state.syncState,
      }),
      merge: (persistedState, currentState) => {
        const persisted = persistedState as Partial<GroceryState>;
        return {
          ...currentState,
          ...persisted,
          // Merge user templates with built-in ones
          templates: [
            ...BUILT_IN_TEMPLATES,
            ...(persisted.templates ?? []),
          ],
        };
      },
    }
  )
);
