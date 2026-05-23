import React, { useCallback, useState } from 'react'
import { View, FlatList, Text, StyleSheet, SafeAreaView, TouchableOpacity } from 'react-native'
import { useFocusEffect } from '@react-navigation/native'
import { collection, query, where, getDocs } from 'firebase/firestore'
import { db } from '../../config/firebase'
import BookingCard from '../../components/BookingCard'
import LoadingSpinner from '../../components/LoadingSpinner'
import { useAuth } from '../../context/AuthContext'
import { useTheme } from '../../context/ThemeContext'
import { Ionicons } from '@expo/vector-icons'

export default function BookingHistoryScreen({ navigation }: any) {
  const { theme } = useTheme()
  const { user } = useAuth()
  const [bookings, setBookings] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useFocusEffect(
    useCallback(() => {
      setLoading(true)
      const q = query(
        collection(db, 'bookings'),
        where('guestId', '==', user!.uid),
        where('status', 'in', ['Completed', 'Declined']),
      )
      getDocs(q).then((snap) => {
        setBookings(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
        setLoading(false)
      })
    }, []),
  )

  if (loading) return <LoadingSpinner />

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={22} color={theme.text} />
        </TouchableOpacity>
        <Text style={[styles.heading, { color: theme.text }]}>Booking History</Text>
        <View style={{ width: 22 }} />
      </View>
      {bookings.length === 0 ? (
        <Text style={[styles.empty, { color: theme.subtext }]}>No past bookings.</Text>
      ) : (
        <FlatList
          data={bookings}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <BookingCard booking={item} onPress={() => navigation.navigate('BookingStatus', { booking: item })} />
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
  list: { padding: 16 },
  empty: { textAlign: 'center', marginTop: 40, fontSize: 16 },
})
