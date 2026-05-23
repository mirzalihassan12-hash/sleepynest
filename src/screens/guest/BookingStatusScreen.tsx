import React, { useEffect, useState } from 'react'
import {
  View, Text, ScrollView, StyleSheet, SafeAreaView,
  TouchableOpacity, Alert,
} from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import StatusTimeline from '../../components/StatusTimeline'
import { useTheme } from '../../context/ThemeContext'
import { formatDate, getCheckInIndicator } from '../../utils/dateHelpers'
import { updateBookingStatus } from '../../services/bookingService'
import { useAuth } from '../../context/AuthContext'
import { raiseDispute } from '../../services/disputeService'

export default function BookingStatusScreen({ route, navigation }: any) {
  const { theme } = useTheme()
  const { user } = useAuth()
  const { booking } = route.params
  const [status, setStatus] = useState(booking.status)
  const [loading, setLoading] = useState(false)

  async function handleAction(newStatus: string) {
    setLoading(true)
    try {
      await updateBookingStatus(booking.id, newStatus as any, user!.uid)
      setStatus(newStatus)
    } catch (e: any) {
      Alert.alert('Error', e.message)
    } finally {
      setLoading(false)
    }
  }

  async function handleDispute() {
    Alert.prompt('Raise Dispute', 'Describe the issue:', async (reason) => {
      if (!reason) return
      setLoading(true)
      try {
        await raiseDispute(booking.id, user!.uid, reason)
        setStatus('Disputed')
      } catch (e: any) {
        Alert.alert('Error', e.message)
      } finally {
        setLoading(false)
      }
    })
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={22} color={theme.text} />
        </TouchableOpacity>
        <Text style={[styles.heading, { color: theme.text }]}>Booking Status</Text>
        <View style={{ width: 22 }} />
      </View>

      <ScrollView contentContainerStyle={styles.body}>
        <StatusTimeline currentStatus={status} />

        <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <Text style={[styles.indicator, { color: theme.primary }]}>{getCheckInIndicator(booking.checkIn)}</Text>
          <Text style={[styles.detailText, { color: theme.subtext }]}>Check-in: {formatDate(booking.checkIn)}</Text>
          <Text style={[styles.detailText, { color: theme.subtext }]}>Check-out: {formatDate(booking.checkOut)}</Text>
          <Text style={[styles.detailText, { color: theme.subtext }]}>Guests: {booking.guests}</Text>
          <Text style={[styles.detailText, { color: theme.subtext }]}>Total: £{booking.totalPrice}</Text>
          {booking.notes ? <Text style={[styles.detailText, { color: theme.subtext }]}>Notes: {booking.notes}</Text> : null}
        </View>

        <Text style={[styles.sectionTitle, { color: theme.text }]}>Audit Log</Text>
        {(booking.auditLog || []).map((entry: any, i: number) => (
          <View key={i} style={[styles.logEntry, { borderLeftColor: theme.primary }]}>
            <Text style={[styles.logAction, { color: theme.text }]}>{entry.action}</Text>
            <Text style={[styles.logMeta, { color: theme.subtext }]}>{new Date(entry.timestamp).toLocaleString()}</Text>
            {entry.reason ? <Text style={[styles.logMeta, { color: theme.subtext }]}>Reason: {entry.reason}</Text> : null}
          </View>
        ))}

        {status === 'Approved' && (
          <TouchableOpacity style={[styles.actionBtn, { backgroundColor: '#9C27B0' }]} onPress={() => handleAction('Confirmed')} disabled={loading}>
            <Text style={styles.actionBtnText}>Confirm Stay</Text>
          </TouchableOpacity>
        )}
        {status === 'Confirmed' && (
          <TouchableOpacity style={[styles.actionBtn, { backgroundColor: '#4CAF50' }]} onPress={() => handleAction('Checked-In')} disabled={loading}>
            <Text style={styles.actionBtnText}>Check In</Text>
          </TouchableOpacity>
        )}
        {status === 'Checked-In' && (
          <TouchableOpacity style={[styles.actionBtn, { backgroundColor: '#607D8B' }]} onPress={() => handleAction('Checked-Out')} disabled={loading}>
            <Text style={styles.actionBtnText}>Check Out</Text>
          </TouchableOpacity>
        )}
        {status === 'Checked-Out' && (
          <TouchableOpacity style={[styles.actionBtn, { backgroundColor: '#4CAF50' }]} onPress={() => handleAction('Completed')} disabled={loading}>
            <Text style={styles.actionBtnText}>Mark Completed</Text>
          </TouchableOpacity>
        )}
        {status === 'Completed' && (
          <TouchableOpacity
            style={[styles.actionBtn, { backgroundColor: theme.primary }]}
            onPress={() => navigation.navigate('LeaveReview', { booking })}
          >
            <Text style={styles.actionBtnText}>Leave Review</Text>
          </TouchableOpacity>
        )}
        {(status === 'Checked-Out' || status === 'Completed') && status !== 'Disputed' && (
          <TouchableOpacity style={[styles.actionBtn, { backgroundColor: '#F44336', marginTop: 8 }]} onPress={handleDispute} disabled={loading}>
            <Text style={styles.actionBtnText}>Raise Dispute</Text>
          </TouchableOpacity>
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
  detailText: { fontSize: 14, marginBottom: 4 },
  sectionTitle: { fontSize: 16, fontWeight: '600', marginBottom: 10 },
  logEntry: { borderLeftWidth: 3, paddingLeft: 12, marginBottom: 10 },
  logAction: { fontSize: 14, fontWeight: '500' },
  logMeta: { fontSize: 12, marginTop: 2 },
  actionBtn: { borderRadius: 10, paddingVertical: 13, alignItems: 'center', marginTop: 16 },
  actionBtnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
})
