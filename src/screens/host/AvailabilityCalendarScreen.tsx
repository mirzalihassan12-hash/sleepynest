import React, { useEffect, useState } from 'react'
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, Alert } from 'react-native'
import { Calendar } from 'react-native-calendars'
import { Ionicons } from '@expo/vector-icons'
import { collection, query, where, getDocs } from 'firebase/firestore'
import { updateListing } from '../../services/listingService'
import { db } from '../../config/firebase'
import LoadingSpinner from '../../components/LoadingSpinner'
import { useTheme } from '../../context/ThemeContext'

export default function AvailabilityCalendarScreen({ route, navigation }: any) {
  const { theme } = useTheme()
  const { listing } = route.params
  const [markedDates, setMarkedDates] = useState<Record<string, any>>({})
  const [blockedDates, setBlockedDates] = useState<string[]>(listing.blockedDates || [])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadBookedDates() {
      const q = query(
        collection(db, 'bookings'),
        where('listingId', '==', listing.id),
        where('status', 'in', ['Approved', 'Confirmed', 'Checked-In']),
      )
      const snap = await getDocs(q)
      const dates: Record<string, any> = {}

      snap.docs.forEach((d) => {
        const { checkIn, checkOut } = d.data()
        const current = new Date(checkIn)
        const end = new Date(checkOut)
        while (current <= end) {
          const key = current.toISOString().split('T')[0]
          dates[key] = { selected: true, selectedColor: '#F44336', disableTouchEvent: true }
          current.setDate(current.getDate() + 1)
        }
      })

      blockedDates.forEach((d) => {
        dates[d] = { selected: true, selectedColor: '#888', disableTouchEvent: false }
      })

      setMarkedDates(dates)
      setLoading(false)
    }
    loadBookedDates()
  }, [])

  function toggleBlock(dateString: string) {
    setBlockedDates((prev) => {
      const updated = prev.includes(dateString)
        ? prev.filter((d) => d !== dateString)
        : [...prev, dateString]

      setMarkedDates((m) => {
        const newMarked = { ...m }
        if (updated.includes(dateString)) {
          newMarked[dateString] = { selected: true, selectedColor: '#888' }
        } else {
          delete newMarked[dateString]
        }
        return newMarked
      })

      updateListing(listing.id, { blockedDates: updated } as any).catch(() =>
        Alert.alert('Error', 'Failed to save blocked date.')
      )
      return updated
    })
  }

  if (loading) return <LoadingSpinner />

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={22} color={theme.text} />
        </TouchableOpacity>
        <Text style={[styles.heading, { color: theme.text }]}>Availability</Text>
        <View style={{ width: 22 }} />
      </View>

      <Calendar
        markedDates={markedDates}
        onDayPress={(day: any) => toggleBlock(day.dateString)}
        theme={{
          backgroundColor: theme.background,
          calendarBackground: theme.background,
          textSectionTitleColor: theme.subtext,
          dayTextColor: theme.text,
          todayTextColor: theme.primary,
          selectedDayTextColor: '#fff',
          monthTextColor: theme.text,
          arrowColor: theme.primary,
        }}
      />

      <View style={styles.legend}>
        <View style={styles.legendItem}>
          <View style={[styles.dot, { backgroundColor: '#F44336' }]} />
          <Text style={{ color: theme.subtext }}>Booked</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.dot, { backgroundColor: '#888' }]} />
          <Text style={{ color: theme.subtext }}>Blocked by you</Text>
        </View>
      </View>
      <Text style={[styles.hint, { color: theme.subtext }]}>Tap a date to block/unblock it.</Text>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16 },
  heading: { fontSize: 18, fontWeight: '600' },
  legend: { flexDirection: 'row', gap: 24, paddingHorizontal: 20, marginTop: 16 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  dot: { width: 12, height: 12, borderRadius: 6 },
  hint: { textAlign: 'center', marginTop: 8, fontSize: 13 },
})
