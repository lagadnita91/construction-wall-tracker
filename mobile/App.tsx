import React, { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { LoginScreen, MobileUser } from './pages/LoginScreen';
import { MainWorkspaceScreen } from './pages/MainWorkspaceScreen';
import { setToken } from './services/api';

export default function App() {
  const [user, setUser] = useState<MobileUser | null>(null);

  const handleLogout = () => {
    setToken(null);
    setUser(null);
  };

  return (
    <>
      <StatusBar style="light" />
      {user ? (
        <MainWorkspaceScreen user={user} onLogout={handleLogout} />
      ) : (
        <LoginScreen onAuthenticated={setUser} />
      )}
    </>
  );
}
