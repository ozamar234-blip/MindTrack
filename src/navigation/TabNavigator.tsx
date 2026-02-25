import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { MainTabParamList } from '../types';
import { HomeScreen } from '../screens/HomeScreen';
import { DashboardScreen } from '../screens/DashboardScreen';
import { InsightsScreen } from '../screens/InsightsScreen';
import { HistoryScreen } from '../screens/HistoryScreen';
import { SettingsScreen } from '../screens/SettingsScreen';
import { theme } from '../theme';

const Tab = createBottomTabNavigator<MainTabParamList>();

export const TabNavigator: React.FC = () => (
  <Tab.Navigator
    screenOptions={({ route }) => ({
      headerShown: false,
      tabBarActiveTintColor: theme.colors.primary,
      tabBarInactiveTintColor: theme.colors.textSecondary,
      tabBarStyle: {
        backgroundColor: theme.colors.surface,
        borderTopColor: theme.colors.border,
        paddingBottom: 4,
        height: 60,
      },
      tabBarLabelStyle: {
        fontSize: theme.fontSize.xs,
        fontWeight: '600',
      },
      tabBarIcon: ({ focused, color, size }) => {
        let iconName: keyof typeof Ionicons.glyphMap = 'home';

        switch (route.name) {
          case 'Home':
            iconName = focused ? 'home' : 'home-outline';
            break;
          case 'Dashboard':
            iconName = focused ? 'bar-chart' : 'bar-chart-outline';
            break;
          case 'Insights':
            iconName = focused ? 'bulb' : 'bulb-outline';
            break;
          case 'History':
            iconName = focused ? 'time' : 'time-outline';
            break;
          case 'Settings':
            iconName = focused ? 'settings' : 'settings-outline';
            break;
        }

        return <Ionicons name={iconName} size={size} color={color} />;
      },
    })}
  >
    <Tab.Screen name="Home" component={HomeScreen} options={{ tabBarLabel: 'בית' }} />
    <Tab.Screen name="Dashboard" component={DashboardScreen} options={{ tabBarLabel: 'סטטיסטיקות' }} />
    <Tab.Screen name="Insights" component={InsightsScreen} options={{ tabBarLabel: 'תובנות' }} />
    <Tab.Screen name="History" component={HistoryScreen} options={{ tabBarLabel: 'היסטוריה' }} />
    <Tab.Screen name="Settings" component={SettingsScreen} options={{ tabBarLabel: 'הגדרות' }} />
  </Tab.Navigator>
);
