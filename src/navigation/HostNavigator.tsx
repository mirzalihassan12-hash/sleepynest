import React from 'react'
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs'
import { createStackNavigator } from '@react-navigation/stack'
import { Ionicons } from '@expo/vector-icons'
import MyListingsScreen from '../screens/host/MyListingsScreen'
import CreateListingScreen from '../screens/host/CreateListingScreen'
import EditListingScreen from '../screens/host/EditListingScreen'
import BookingInboxScreen from '../screens/host/BookingInboxScreen'
import BookingDetailScreen from '../screens/host/BookingDetailScreen'
import AvailabilityCalendarScreen from '../screens/host/AvailabilityCalendarScreen'
import { useTheme } from '../context/ThemeContext'

const Tab = createBottomTabNavigator()
const ListingsStack = createStackNavigator()
const InboxStack = createStackNavigator()

function ListingsStackNav() {
  return (
    <ListingsStack.Navigator screenOptions={{ headerShown: false }}>
      <ListingsStack.Screen name="MyListings" component={MyListingsScreen} />
      <ListingsStack.Screen name="CreateListing" component={CreateListingScreen} />
      <ListingsStack.Screen name="EditListing" component={EditListingScreen} />
      <ListingsStack.Screen name="AvailabilityCalendar" component={AvailabilityCalendarScreen} />
    </ListingsStack.Navigator>
  )
}

function InboxStackNav() {
  return (
    <InboxStack.Navigator screenOptions={{ headerShown: false }}>
      <InboxStack.Screen name="BookingInbox" component={BookingInboxScreen} />
      <InboxStack.Screen name="BookingDetail" component={BookingDetailScreen} />
    </InboxStack.Navigator>
  )
}

export default function HostNavigator() {
  const { theme } = useTheme()
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: theme.primary,
        tabBarInactiveTintColor: theme.subtext,
        tabBarStyle: { backgroundColor: theme.card, borderTopColor: theme.border },
        tabBarIcon: ({ color, size }) => {
          const icons: Record<string, string> = {
            Listings: 'home',
            Inbox: 'mail',
          }
          return <Ionicons name={icons[route.name] as any} size={size} color={color} />
        },
      })}
    >
      <Tab.Screen name="Listings" component={ListingsStackNav} />
      <Tab.Screen name="Inbox" component={InboxStackNav} />
    </Tab.Navigator>
  )
}
