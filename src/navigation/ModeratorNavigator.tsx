import React from 'react'
import { createStackNavigator } from '@react-navigation/stack'
import DisputeListScreen from '../screens/moderator/DisputeListScreen'
import ResolveDisputeScreen from '../screens/moderator/ResolveDisputeScreen'

const Stack = createStackNavigator()

export default function ModeratorNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="DisputeList" component={DisputeListScreen} />
      <Stack.Screen name="ResolveDispute" component={ResolveDisputeScreen} />
    </Stack.Navigator>
  )
}
