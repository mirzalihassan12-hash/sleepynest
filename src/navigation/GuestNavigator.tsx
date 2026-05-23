import React from 'react'
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs'
import { createStackNavigator } from '@react-navigation/stack'
import { Ionicons } from '@expo/vector-icons'
import BrowseScreen from '../screens/guest/BrowseScreen'
import PropertyDetailScreen from '../screens/guest/PropertyDetailScreen'
import BookingRequestScreen from '../screens/guest/BookingRequestScreen'
import MyBookingsScreen from '../screens/guest/MyBookingsScreen'
import BookingStatusScreen from '../screens/guest/BookingStatusScreen'
import LeaveReviewScreen from '../screens/guest/LeaveReviewScreen'
import BookingHistoryScreen from '../screens/guest/BookingHistoryScreen'
import { useTheme } from '../context/ThemeContext'

const Tab = createBottomTabNavigator()
const BrowseStack = createStackNavigator()
const BookingsStack = createStackNavigator()

function BrowseStackNav() {
  return (
    <BrowseStack.Navigator screenOptions={{ headerShown: false }}>
      <BrowseStack.Screen name="Browse" component={BrowseScreen} />
      <BrowseStack.Screen name="PropertyDetail" component={PropertyDetailScreen} />
      <BrowseStack.Screen name="BookingRequest" component={BookingRequestScreen} />
    </BrowseStack.Navigator>
  )
}

function BookingsStackNav() {
  return (
    <BookingsStack.Navigator screenOptions={{ headerShown: false }}>
      <BookingsStack.Screen name="MyBookings" component={MyBookingsScreen} />
      <BookingsStack.Screen name="BookingStatus" component={BookingStatusScreen} />
      <BookingsStack.Screen name="LeaveReview" component={LeaveReviewScreen} />
      <BookingsStack.Screen name="BookingHistory" component={BookingHistoryScreen} />
    </BookingsStack.Navigator>
  )
}

export default function GuestNavigator() {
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
            Explore: 'search',
            'My Bookings': 'calendar',
          }
          return <Ionicons name={icons[route.name] as any} size={size} color={color} />
        },
      })}
    >
      <Tab.Screen name="Explore" component={BrowseStackNav} />
      <Tab.Screen name="My Bookings" component={BookingsStackNav} />
    </Tab.Navigator>
  )
}
