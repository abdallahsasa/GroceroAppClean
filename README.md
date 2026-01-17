# Grocero

A calm, minimal grocery companion that remembers what you buy and helps you restock without thinking.

## Features

### Multi-Language Support
- **English** - Default language
- **Arabic (العربية)** - Full RTL support
- **Turkish (Türkçe)** - Complete translation

### My List (Main Tab)
- Add grocery items with smart autocomplete
- **Quantity support**: Set amounts with units (pcs, kg, g, L, ml)
- **Save button**: Save your current list for quick reuse later
- **Recent lists**: Quick access to past shopping lists when empty
- Tap items to check them off as purchased
- Swipe right to check, swipe left to delete
- Items persist between sessions
- "Clear" button removes completed items and saves as session

### Smart Autocomplete
- **Personal history first**: Items you've bought before appear at the top
- **Frequency ranking**: Most frequently purchased items rank higher
- **200+ common groceries** included for new users
- **Already added indicator**: Shows which items are already in your list
- Tap an empty input to see recent items for quick re-adding

### Smart List Tab
- **Ready Lists**: Pre-built templates (Weekly Basics, Solo Essentials, Family Staples)
- **Probably Out Of**: Items you likely need based on purchase frequency
- **Suggested Items**: Smart recommendations based on your habits
- **Purchase History**: Organized by week, month, and older
- One-tap add for any suggestion

### Settings Tab
- **Grocery Reminders**: Optional gentle reminders to shop
- **Household Size**: Just me, Two people, or Family
- **Shopping Frequency**: Weekly or twice a week
- **Diet Preference**: Normal, Vegetarian, or No pork
- **Save Templates**: Save your current list as a reusable template
- **My Templates**: Manage your custom templates

## How It Works

1. **Add items** to your grocery list (autocomplete helps you type faster)
2. **Set quantities** by tapping the qty badge on any item
3. **Check off** items when you buy them - the app remembers
4. **Over time**, the Smart List learns your habits
5. **Before shopping**, check Smart List for "Probably Out Of" suggestions
6. **Use templates** for quick list creation

## Key Principles

- **Offline-first**: Works without internet
- **No account required**: All data stored locally
- **Simple and fast**: Every feature reduces thinking
- **iOS-native feel**: Follows Apple Human Interface Guidelines

## Supported Units

- **pcs** - pieces (eggs, bread loaves)
- **kg** - kilograms
- **g** - grams
- **L** - liters
- **ml** - milliliters

## Tech Stack

- Expo SDK 53 with React Native
- Zustand for state management with AsyncStorage persistence
- NativeWind (TailwindCSS) for styling
- React Native Reanimated for animations
- Expo Haptics for tactile feedback

## Structure

```
src/
├── app/
│   ├── (tabs)/
│   │   ├── _layout.tsx    # Tab navigation (List, Smart, Settings)
│   │   ├── index.tsx      # My List screen
│   │   ├── two.tsx        # Smart List screen
│   │   └── settings.tsx   # Settings screen
│   └── _layout.tsx        # Root layout
├── components/
│   └── GroceryAutocomplete.tsx  # Smart input with suggestions
├── lib/
│   ├── groceryStore.ts    # Zustand store with all data models
│   ├── commonGroceries.ts # 200+ common grocery items
│   └── cn.ts              # Classname utility
```

## Built-in Templates

1. **Weekly Basics**: Milk, Eggs, Bread, Butter, Bananas, Chicken, Rice
2. **Solo Essentials**: Smaller portions for one person
3. **Family Staples**: Larger quantities for families

## Categories

Items are auto-categorized based on name:
- **Dairy**: milk, eggs, cheese, yogurt, butter, cream
- **Bakery**: bread, bagels, muffins, croissants
- **Meat**: chicken, beef, pork, fish, salmon, bacon
- **Produce**: fruits and vegetables
- **Pantry**: rice, pasta, cereal, flour, sugar
- **Beverages**: coffee, tea, juice, water
- **Household**: soap, shampoo, detergent, paper products
