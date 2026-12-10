// Family Meal Planner - Main App Component

import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '../shared/hooks/useAuth';
import { useStageBridge } from '../shared/stageBridge';
import LoginScreen from './screens/LoginScreen';
import DashboardScreen from './screens/DashboardScreen';
import ProfileScreen from './screens/ProfileScreen';
import ChatScreen from './screens/ChatScreen';
import WeekPlanScreen from './screens/WeekPlanScreen';
import MealDetailScreen from './screens/MealDetailScreen';
import DemoEntryScreen from './screens/DemoEntryScreen';
import MenuScreen from './screens/MenuScreen';
import ShoppingListScreen from './screens/ShoppingListScreen';
import PantryScreen from './screens/PantryScreen';
import FamilyWishesScreen from './screens/FamilyWishesScreen';
import KochplanScreen from './screens/KochplanScreen';
import ChallengeScreen from './screens/ChallengeScreen';
import LiveCookingScreen from './screens/LiveCookingScreen';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return <div>Laden...</div>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}

function App() {
  useStageBridge();
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginScreen />} />
        <Route path="/demo/:scenario/:view" element={<DemoEntryScreen />} />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <DashboardScreen />
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <ProfileScreen />
            </ProtectedRoute>
          }
        />
        <Route
          path="/wishes"
          element={<ProtectedRoute><FamilyWishesScreen /></ProtectedRoute>}
        />
        <Route
          path="/chat"
          element={
            <ProtectedRoute>
              <ChatScreen />
            </ProtectedRoute>
          }
        />
        <Route
          path="/week-plan"
          element={
            <ProtectedRoute>
              <WeekPlanScreen />
            </ProtectedRoute>
          }
        />
        <Route
          path="/menu"
          element={<ProtectedRoute><MenuScreen /></ProtectedRoute>}
        />
        <Route
          path="/shopping"
          element={<ProtectedRoute><ShoppingListScreen /></ProtectedRoute>}
        />
        <Route
          path="/pantry"
          element={<ProtectedRoute><PantryScreen /></ProtectedRoute>}
        />
        <Route
          path="/kochplan"
          element={<ProtectedRoute><KochplanScreen /></ProtectedRoute>}
        />
        <Route path="/challenge" element={<ProtectedRoute><ChallengeScreen /></ProtectedRoute>} />
        <Route path="/cook" element={<ProtectedRoute><LiveCookingScreen /></ProtectedRoute>} />
        <Route
          path="/meals/:mealId"
          element={
            <ProtectedRoute>
              <MealDetailScreen />
            </ProtectedRoute>
          }
        />
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
