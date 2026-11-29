import React, { useState } from 'react';
import { StatusBar } from 'expo-status-bar';

import { setToken } from './services/api';
import { LoginScreen, MobileUser } from './Screen/LoginScreen';
import RegistrationScreen from './Screen/RegistrationScreen';
import { MainWorkspaceScreen } from './Screen/MainWorkspaceScreen';

export default function App() {
  const [user, setUser] = useState<MobileUser | null>(null);
  const [showRegistration, setShowRegistration] = useState(false);

  const handleLogout = () => {
    setToken(null);
    setUser(null);
    setShowRegistration(false);
  };

  const handleAuthenticated = (authenticatedUser: MobileUser) => {
    setUser(authenticatedUser);
    setShowRegistration(false);
  };

  return (
    <>
      <StatusBar style="light" />

      {user ? (
        <MainWorkspaceScreen
          user={user}
          onLogout={handleLogout}
        />
      ) : showRegistration ? (
        <RegistrationScreen
          onRegistered={() => setShowRegistration(false)}
          onBackToLogin={() => setShowRegistration(false)}
        />
      ) : (
        <LoginScreen
          onAuthenticated={handleAuthenticated}
          onRegister={() => setShowRegistration(true)}
        />
      )}
    </>
  );
}