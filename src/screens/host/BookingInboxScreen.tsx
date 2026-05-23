import React, { useCallback, useState } from 'react'
import { View, FlatList, Text, StyleSheet, SafeAreaView, TouchableOpacity } from 'react-native'
import { useFocusEffect } from '@react-navigation/native'
import { Ionicons } from '@expo/vector-icons'
import { fetchHostBookings } from '../../services/bookingService'
import BookingCard from '../../components/BookingCard'
import LoadingSpinner from '../../components/LoadingSpinner'
import { useAuth } from '../../context/AuthContext'
import { useTheme } from '../../context/ThemeContext'
import { logoutUser } from '../../services/authService'

export default function BookingInboxScreen({ navigation }: any) {
  const { theme, toggle, mode } = useTheme()
  const { user } = useAuth()
  const [bookings, setBookings] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useFocusEffect(
    useCallback(() => {
      setLoading(true)
      fetchHostBookings(user!.uid).then((data) => {
        setBookings(data.sort((a: any, b: any) => b.createdAt.localeCompare(a.createdAt)))
        setLoading(false)
      })
    }, []),
  )

  if (loading) return <LoadingSpinner />

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.header}>
        <Text style={[styles.heading, { color: theme.text }]}>Booking Inbox</Text>
        <View style={styles.headerActions}>
          <TouchableOpacity onPress={toggle} style={styles.iconBtn}>
            <Ionicons name={mode === 'dark' ? 'sunny' : 'moon'} size={22} color={theme.text} />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => logoutUser()} style={styles.iconBtn}>
            <Ionicons name="log-out-outline" size={22} color={theme.text} />
          </TouchableOpacity>
        </View>
      </View>
      {bookings.length === 0 ? (
        <Text style={[styles.empty, { color: theme.subtext }]}>No bookings yet.</Text>
      ) : (
        <FlatList
          data={bookings}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <BookingCard
              booking={item}
              onPress={() => navigation.navigate('BookingDetail', { booking: item })}
            />
          )}
          contentContainerStyle={styles.list}
        />
      )}
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16 },
  heading: { fontSize: 22, fontWeight: '700' },
  headerActions: { flexDirection: 'row', gap: 8 },
  iconBtn: { padding: 4 },
  list: { padding: 16 },
  empty: { textAlign: 'center', marginTop: 40, fontSize: 16 },
})
