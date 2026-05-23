import React from 'react'
import { NavigationContainer } from '@react-navigation/native'
import { createStackNavigator } from '@react-navigation/stack'
import { useAuth } from '../context/AuthContext'
import LoadingSpinner from '../components/LoadingSpinner'
import LoginScreen from '../screens/auth/LoginScreen'
import RegisterScreen from '../screens/auth/RegisterScreen'
import GuestNavigator from './GuestNavigator'
import HostNavigator from './HostNavigator'
import ModeratorNavigator from './ModeratorNavigator'

const Stack = createStackNavigator()

function AuthStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Register" component={RegisterScreen} />
    </Stack.Navigator>
  )
}

export default function AppNavigator() {
  const { user, role, loading } = useAuth()

  if (loading) return <LoadingSpinner />

  return (
    <NavigationContainer>
      {!user ? (
        <AuthStack />
      ) : role === 'host' ? (
        <HostNavigator />
      ) : role === 'moderator' ? (
        <ModeratorNavigator />
      ) : (
        <GuestNavigator />
      )}
    </NavigationContainer>
  )
}
