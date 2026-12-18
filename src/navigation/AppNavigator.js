import { MaterialCommunityIcons } from '@expo/vector-icons';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { ActivityIndicator, Text } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AUTH_COPY } from '../constants/auth';
import { navigationTheme } from '../constants/paperTheme';
import { ROUTES } from '../constants/routes';
import { COLORS } from '../constants/theme';
import LoginScreen from '../screens/LoginScreen';
import ProfileScreen from '../screens/ProfileScreen';
import RegisterScreen from '../screens/RegisterScreen';
import TaskFormScreen from '../screens/TaskFormScreen';
import TaskListScreen from '../screens/TaskListScreen';
import { useAuthStore } from '../store/useAuthStore';
import { useTaskStore } from '../store/useTaskStore';

const AuthStack = createNativeStackNavigator();
const MainStack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

/**
 * Bottom tab navigator hosting the Task List and Profile tabs.
 *
 * @returns {import('react').ReactElement} Bottom tabs navigator.
 */
function MainTabsNavigator() {
  const insets = useSafeAreaInsets();
  const bottomInset = Math.max(insets.bottom, 6);

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.textSecondary,
        tabBarStyle: [
          styles.tabBar,
          { height: 56 + bottomInset, paddingBottom: bottomInset },
        ],
        tabBarLabelStyle: styles.tabBarLabel,
        tabBarIcon: ({ focused, color, size }) => {
          const iconName =
            route.name === ROUTES.TASKS
              ? focused
                ? 'checkbox-marked-circle'
                : 'checkbox-marked-circle-outline'
              : focused
                ? 'account-circle'
                : 'account-circle-outline';
          return (
            <MaterialCommunityIcons name={iconName} size={size} color={color} />
          );
        },
      })}
    >
      <Tab.Screen name={ROUTES.TASKS} component={TaskListScreen} />
      <Tab.Screen name={ROUTES.PROFILE} component={ProfileScreen} />
    </Tab.Navigator>
  );
}

/**
 * Root navigation tree that reacts to Firebase Auth state via `useAuthStore`
 * and automatically manages the per-user Firestore task listener via `useTaskStore`.
 *
 * @returns {import('react').ReactElement} NavigationContainer with Auth or Main flow.
 */
export default function AppNavigator() {
  const user = useAuthStore((state) => state.user);
  const initializing = useAuthStore((state) => state.initializing);
  const startAuthListener = useAuthStore((state) => state.startAuthListener);

  const startTasksListener = useTaskStore((state) => state.startTasksListener);
  const resetTasks = useTaskStore((state) => state.resetTasks);

  useEffect(() => startAuthListener(), [startAuthListener]);

  useEffect(() => {
    if (!user?.uid) {
      resetTasks();
      return undefined;
    }
    return startTasksListener(user.uid);
  }, [user?.uid, startTasksListener, resetTasks]);

  if (initializing) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text variant="bodyMedium" style={styles.loadingText}>
          {AUTH_COPY.checkingSession}
        </Text>
      </View>
    );
  }

  return (
    <NavigationContainer theme={navigationTheme}>
      {user ? (
        <MainStack.Navigator screenOptions={{ headerShown: false }}>
          <MainStack.Screen
            name={ROUTES.MAIN_TABS}
            component={MainTabsNavigator}
          />
          <MainStack.Screen
            name={ROUTES.TASK_FORM}
            component={TaskFormScreen}
          />
        </MainStack.Navigator>
      ) : (
        <AuthStack.Navigator screenOptions={{ headerShown: false }}>
          <AuthStack.Screen name={ROUTES.LOGIN} component={LoginScreen} />
          <AuthStack.Screen name={ROUTES.REGISTER} component={RegisterScreen} />
        </AuthStack.Navigator>
      )}
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  loadingText: {
    color: COLORS.textSecondary,
  },
  tabBar: {
    backgroundColor: COLORS.surface,
    borderTopColor: COLORS.borderSubtle,
    paddingTop: 4,
  },
  tabBarLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
});
