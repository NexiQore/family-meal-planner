// Family Meal Planner - Main App Component

import { BrowserRouter, Routes, Route } from 'react-router-dom';

// TODO: Import screens as they are created
// import LoginScreen from './screens/LoginScreen';
// import ProfileScreen from './screens/ProfileScreen';
// import WeekPlanScreen from './screens/WeekPlanScreen';
// import RecipeScreen from './screens/RecipeScreen';
// import ShoppingListScreen from './screens/ShoppingListScreen';
// import ChatScreen from './screens/ChatScreen';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* TODO: Add routes */}
        <Route path="/" element={<div>Family Meal Planner - Coming Soon</div>} />
        {/* 
        <Route path="/login" element={<LoginScreen />} />
        <Route path="/profile" element={<ProfileScreen />} />
        <Route path="/week-plan" element={<WeekPlanScreen />} />
        <Route path="/recipe/:id" element={<RecipeScreen />} />
        <Route path="/shopping-list" element={<ShoppingListScreen />} />
        <Route path="/chat" element={<ChatScreen />} />
        */}
      </Routes>
    </BrowserRouter>
  );
}

export default App;

