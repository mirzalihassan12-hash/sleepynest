import React, { useState } from 'react'
import {
  View, Text, ScrollView, StyleSheet, SafeAreaView,
  TouchableOpacity, ActivityIndicator, Alert,
} from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { updateBookingStatus } from '../../services/bookingService'
import StatusTimeline from '../../components/StatusTimeline'
import { useAuth } from '../../context/AuthContext'
import { useTheme } from '../../context/ThemeContext'
import { formatDate, getCheckInIndicator } from '../../utils/dateHelpers'

export default function BookingDetailScreen({ route, navigation }: any) {
  const { theme } = useTheme()
  const { user } = useAuth()
  const { booking } = route.params
  const [status, setStatus] = useState(booking.status)
  const [loading, setLoading] = useState(false)

  async function handleAction(newStatus: string, reason = '') {
    setLoading(true)
    try {
      await updateBookingStatus(booking.id, newStatus as any, user!.uid, reason)
      setStatus(newStatus)
    } catch (e: any) {
      Alert.alert('Error', e.message)
    } finally {
      setLoading(false)
    }
  }

  function promptDecline() {
    Alert.prompt('Decline Booking', 'Reason for declining (optional):', (reason) => {
      handleAction('Declined', reason || '')
    })
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={22} color={theme.text} />
        </TouchableOpacity>
        <Text style={[styles.heading, { color: theme.text }]}>Booking Detail</Text>
        <View style={{ width: 22 }} />
      </View>

      <ScrollView contentContainerStyle={styles.body}>
        <StatusTimeline currentStatus={status} />

        <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <Text style={[styles.indicator, { color: theme.primary }]}>{getCheckInIndicator(booking.checkIn)}</Text>
          <Text style={[styles.detail, { color: theme.subtext }]}>Check-in: {formatDate(booking.checkIn)}</Text>
          <Text style={[styles.detail, { color: theme.subtext }]}>Check-out: {formatDate(booking.checkOut)}</Text>
          <Text style={[styles.detail, { color: theme.subtext }]}>Guests: {booking.guests}</Text>
          <Text style={[styles.detail, { color: theme.subtext }]}>Total: £{booking.totalPrice}</Text>
          {booking.notes ? <Text style={[styles.detail, { color: theme.subtext }]}>Guest notes: {booking.notes}</Text> : null}
        </View>

        <Text style={[styles.sectionTitle, { color: theme.text }]}>Audit Log</Text>
        {(booking.auditLog || []).map((entry: any, i: number) => (
          <View key={i} style={[styles.logEntry, { borderLeftColor: theme.primary }]}>
            <Text style={[styles.logAction, { color: theme.text }]}>{entry.action}</Text>
            <Text style={[styles.logMeta, { color: theme.subtext }]}>{new Date(entry.timestamp).toLocaleString()}</Text>
            {entry.reason ? <Text style={[styles.logMeta, { color: theme.subtext }]}>Reason: {entry.reason}</Text> : null}
          </View>
        ))}

        {status === 'Requested' && (
          <View style={styles.actionRow}>
            <TouchableOpacity
              style={[styles.actionBtn, { backgroundColor: '#4CAF50', flex: 1 }]}
              onPress={() => handleAction('Approved')}
              disabled={loading}
            >
              {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.actionBtnText}>Approve</Text>}
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.actionBtn, { backgroundColor: '#F44336', flex: 1 }]}
              onPress={promptDecline}
              disabled={loading}
            >
              <Text style={styles.actionBtnText}>Decline</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16 },
  heading: { fontSize: 18, fontWeight: '600' },
  body: { padding: 16, paddingBottom: 32 },
  card: { borderWidth: 1, borderRadius: 10, padding: 14, marginBottom: 20 },
  indicator: { fontSize: 15, fontWeight: '600', marginBottom: 8 },
  detail: { fontSize: 14, marginBottom: 4 },
  sectionTitle: { fontSize: 16, fontWeight: '600', marginBottom: 10 },
  logEntry: { borderLeftWidth: 3, paddingLeft: 12, marginBottom: 10 },
  logAction: { fontSize: 14, fontWeight: '500' },
  logMeta: { fontSize: 12, marginTop: 2 },
  actionRow: { flexDirection: 'row', gap: 12, marginTop: 20 },
  actionBtn: { borderRadius: 10, paddingVertical: 13, alignItems: 'center' },
  actionBtnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
})
