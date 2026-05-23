import React, { useState } from 'react'
import {
  View, Text, TextInput, ScrollView, StyleSheet,
  TouchableOpacity, ActivityIndicator, SafeAreaView, Alert,
} from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { submitBookingRequest } from '../../services/bookingService'
import { calculatePriceBreakdown } from '../../utils/priceCalculator'
import { useAuth } from '../../context/AuthContext'
import { useTheme } from '../../context/ThemeContext'

export default function BookingRequestScreen({ route, navigation }: any) {
  const { theme } = useTheme()
  const { user } = useAuth()
  const { listing } = route.params

  const [checkIn, setCheckIn] = useState('')
  const [checkOut, setCheckOut] = useState('')
  const [guests, setGuests] = useState('1')
  const [notes, setNotes] = useState('')
  const [loading, setLoading] = useState(false)

  const breakdown = checkIn && checkOut && new Date(checkOut) > new Date(checkIn)
    ? calculatePriceBreakdown(listing.nightlyPrice, listing.cleaningFee, checkIn, checkOut)
    : null

  async function handleSubmit() {
    if (!checkIn || !checkOut) { Alert.alert('Error', 'Please enter check-in and check-out dates.'); return }
    if (new Date(checkOut) <= new Date(checkIn)) { Alert.alert('Error', 'Check-out must be after check-in.'); return }
    if (!breakdown) return

    setLoading(true)
    try {
      await submitBookingRequest({
        listingId: listing.id,
        hostId: listing.hostId,
        guestId: user!.uid,
        checkIn, checkOut,
        guests: Number(guests),
        totalPrice: breakdown.total,
        notes,
      })
      Alert.alert('Success', 'Booking request sent!', [{ text: 'OK', onPress: () => navigation.navigate('MyBookings') }])
    } catch (e: any) {
      Alert.alert('Error', e.message || 'Failed to submit booking.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={22} color={theme.text} />
        </TouchableOpacity>
        <Text style={[styles.heading, { color: theme.text }]}>Request Booking</Text>
        <View style={{ width: 22 }} />
      </View>

      <ScrollView contentContainerStyle={styles.body}>
        <Text style={[styles.listingTitle, { color: theme.text }]}>{listing.title}</Text>

        <Text style={[styles.label, { color: theme.text }]}>Check-in Date (YYYY-MM-DD)</Text>
        <TextInput
          style={[styles.input, { backgroundColor: theme.card, color: theme.text, borderColor: theme.border }]}
          placeholder="e.g. 2026-06-10"
          placeholderTextColor={theme.subtext}
          value={checkIn}
          onChangeText={setCheckIn}
        />

        <Text style={[styles.label, { color: theme.text }]}>Check-out Date (YYYY-MM-DD)</Text>
        <TextInput
          style={[styles.input, { backgroundColor: theme.card, color: theme.text, borderColor: theme.border }]}
          placeholder="e.g. 2026-06-13"
          placeholderTextColor={theme.subtext}
          value={checkOut}
          onChangeText={setCheckOut}
        />

        <Text style={[styles.label, { color: theme.text }]}>Number of Guests</Text>
        <TextInput
          style={[styles.input, { backgroundColor: theme.card, color: theme.text, borderColor: theme.border }]}
          keyboardType="numeric"
          value={guests}
          onChangeText={setGuests}
        />

        <Text style={[styles.label, { color: theme.text }]}>Notes (optional)</Text>
        <TextInput
          style={[styles.input, styles.textarea, { backgroundColor: theme.card, color: theme.text, borderColor: theme.border }]}
          placeholder="Any special requests?"
          placeholderTextColor={theme.subtext}
          multiline
          value={notes}
          onChangeText={setNotes}
        />

        {breakdown && (
          <View style={[styles.breakdown, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <Text style={[styles.breakdownTitle, { color: theme.text }]}>Price Breakdown</Text>
            <View style={styles.breakdownRow}>
              <Text style={{ color: theme.subtext }}>£{breakdown.nightlyRate} × {breakdown.nights} night{breakdown.nights !== 1 ? 's' : ''}</Text>
              <Text style={{ color: theme.text }}>£{breakdown.subtotal}</Text>
            </View>
            <View style={styles.breakdownRow}>
              <Text style={{ color: theme.subtext }}>Cleaning fee</Text>
              <Text style={{ color: theme.text }}>£{breakdown.cleaningFee}</Text>
            </View>
            <View style={[styles.breakdownRow, styles.breakdownTotal]}>
              <Text style={[styles.totalLabel, { color: theme.text }]}>Total</Text>
              <Text style={[styles.totalValue, { color: theme.primary }]}>£{breakdown.total}</Text>
            </View>
          </View>
        )}
      </ScrollView>

      <View style={[styles.footer, { backgroundColor: theme.card, borderTopColor: theme.border }]}>
        <TouchableOpacity
          style={[styles.btn, { backgroundColor: theme.primary }]}
          onPress={handleSubmit}
          disabled={loading}
        >
          {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>Send Request</Text>}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16 },
  heading: { fontSize: 18, fontWeight: '600' },
  body: { padding: 16, paddingBottom: 32 },
  listingTitle: { fontSize: 16, fontWeight: '600', marginBottom: 20 },
  label: { fontSize: 14, fontWeight: '500', marginBottom: 6 },
  input: { borderWidth: 1, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 12, marginBottom: 16, fontSize: 14 },
  textarea: { height: 80, textAlignVertical: 'top' },
  breakdown: { borderWidth: 1, borderRadius: 10, padding: 14, marginTop: 8 },
  breakdownTitle: { fontSize: 15, fontWeight: '600', marginBottom: 10 },
  breakdownRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  breakdownTotal: { borderTopWidth: 1, borderTopColor: '#eee', paddingTop: 8, marginTop: 4 },
  totalLabel: { fontWeight: '700', fontSize: 15 },
  totalValue: { fontWeight: '700', fontSize: 15 },
  footer: { padding: 16, borderTopWidth: 1 },
  btn: { borderRadius: 10, paddingVertical: 14, alignItems: 'center' },
  btnText: { color: '#fff', fontWeight: '700', fontSize: 16 },
})
