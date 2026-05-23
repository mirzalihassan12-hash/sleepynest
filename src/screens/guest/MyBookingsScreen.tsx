import React, { useEffect, useState, useCallback } from 'react'
import { View, FlatList, Text, StyleSheet, SafeAreaView, TouchableOpacity } from 'react-native'
import { useFocusEffect } from '@react-navigation/native'
import { fetchGuestBookings } from '../../services/bookingService'
import BookingCard from '../../components/BookingCard'
import LoadingSpinner from '../../components/LoadingSpinner'
import { useAuth } from '../../context/AuthContext'
import { useTheme } from '../../context/ThemeContext'
import { logoutUser } from '../../services/authService'
import { Ionicons } from '@expo/vector-icons'

export default function MyBookingsScreen({ navigation }: any) {
  const { theme, toggle, mode } = useTheme()
  const { user } = useAuth()
  const [bookings, setBookings] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useFocusEffect(
    useCallback(() => {
      setLoading(true)
      fetchGuestBookings(user!.uid).then((data) => {
        setBookings(data.sort((a: any, b: any) => b.createdAt.localeCompare(a.createdAt)))
        setLoading(false)
      })
    }, []),
  )

  if (loading) return <LoadingSpinner />

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.header}>
        <Text style={[styles.heading, { color: theme.text }]}>My Bookings</Text>
        <View style={styles.headerActions}>
          <TouchableOpacity onPress={toggle} style={styles.iconBtn}>
            <Ionicons name={mode === 'dark' ? 'sunny' : 'moon'} size={22} color={theme.text} />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => logoutUser()} style={styles.iconBtn}>
            <Ionicons name="log-out-outline" size={22} color={theme.text} />
          </TouchableOpacity>
        </View>
      </View>

      <TouchableOpacity
        style={[styles.historyBtn, { borderColor: theme.border }]}
        onPress={() => navigation.navigate('BookingHistory')}
      >
        <Text style={{ color: theme.primary }}>View Booking History</Text>
      </TouchableOpacity>

      {bookings.length === 0 ? (
        <Text style={[styles.empty, { color: theme.subtext }]}>No bookings yet.</Text>
      ) : (
        <FlatList
          data={bookings}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <BookingCard
              booking={item}
              onPress={() => navigation.navigate('BookingStatus', { booking: item })}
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
  historyBtn: { marginHorizontal: 16, marginBottom: 8, padding: 12, borderWidth: 1, borderRadius: 8, alignItems: 'center' },
  list: { padding: 16 },
  empty: { textAlign: 'center', marginTop: 40, fontSize: 16 },
})
