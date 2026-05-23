import React from 'react'
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native'
import { formatDate } from '../utils/dateHelpers'

const STATUS_COLORS: Record<string, string> = {
  Requested: '#FFA500', Approved: '#2196F3', Confirmed: '#9C27B0',
  'Checked-In': '#4CAF50', 'Checked-Out': '#607D8B', Completed: '#4CAF50',
  Declined: '#F44336', Disputed: '#F44336', Escalated: '#FF5722',
}

interface Props {
  booking: any
  onPress: () => void
}

export default function BookingCard({ booking, onPress }: Props) {
  const color = STATUS_COLORS[booking.status] || '#999'
  return (
    <TouchableOpacity style={styles.card} onPress={onPress}>
      <View style={styles.row}>
        <Text style={styles.dates}>{formatDate(booking.checkIn)} → {formatDate(booking.checkOut)}</Text>
        <View style={[styles.badge, { backgroundColor: color }]}>
          <Text style={styles.badgeText}>{booking.status}</Text>
        </View>
      </View>
      <Text style={styles.price}>Total: £{booking.totalPrice}</Text>
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  card: { backgroundColor: '#fff', padding: 14, borderRadius: 10, marginBottom: 12, elevation: 1 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  dates: { fontSize: 14, fontWeight: '500', flex: 1, marginRight: 8 },
  badge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 12 },
  badgeText: { color: '#fff', fontSize: 11, fontWeight: '600' },
  price: { fontSize: 13, color: '#555' },
})
