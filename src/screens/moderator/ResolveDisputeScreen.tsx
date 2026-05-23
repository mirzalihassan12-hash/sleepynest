import React, { useState } from 'react'
import {
  View, Text, TextInput, ScrollView, StyleSheet,
  TouchableOpacity, ActivityIndicator, SafeAreaView, Alert,
} from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { resolveDispute } from '../../services/disputeService'
import StatusTimeline from '../../components/StatusTimeline'
import { useAuth } from '../../context/AuthContext'
import { useTheme } from '../../context/ThemeContext'
import { formatDate } from '../../utils/dateHelpers'

export default function ResolveDisputeScreen({ route, navigation }: any) {
  const { theme } = useTheme()
  const { user } = useAuth()
  const { booking } = route.params
  const [decision, setDecision] = useState<'closed' | 'escalated'>('closed')
  const [reason, setReason] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleResolve() {
    if (!reason.trim()) { Alert.alert('Error', 'Please provide a reason.'); return }
    setLoading(true)
    try {
      await resolveDispute(booking.id, user!.uid, decision, reason.trim())
      Alert.alert('Resolved', 'Dispute has been resolved.', [{ text: 'OK', onPress: () => navigation.goBack() }])
    } catch (e: any) {
      Alert.alert('Error', e.message)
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
        <Text style={[styles.heading, { color: theme.text }]}>Resolve Dispute</Text>
        <View style={{ width: 22 }} />
      </View>

      <ScrollView contentContainerStyle={styles.body}>
        <StatusTimeline currentStatus={booking.status} />

        <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <Text style={[styles.detail, { color: theme.subtext }]}>Check-in: {formatDate(booking.checkIn)}</Text>
          <Text style={[styles.detail, { color: theme.subtext }]}>Check-out: {formatDate(booking.checkOut)}</Text>
          <Text style={[styles.detail, { color: theme.subtext }]}>Total: £{booking.totalPrice}</Text>
          {booking.disputeReason ? (
            <Text style={[styles.disputeReason, { color: '#F44336' }]}>Issue: {booking.disputeReason}</Text>
          ) : null}
        </View>

        <Text style={[styles.sectionTitle, { color: theme.text }]}>Audit Log</Text>
        {(booking.auditLog || []).map((entry: any, i: number) => (
          <View key={i} style={[styles.logEntry, { borderLeftColor: theme.primary }]}>
            <Text style={[styles.logAction, { color: theme.text }]}>{entry.action}</Text>
            <Text style={[styles.logMeta, { color: theme.subtext }]}>{new Date(entry.timestamp).toLocaleString()}</Text>
            {entry.reason ? <Text style={[styles.logMeta, { color: theme.subtext }]}>Reason: {entry.reason}</Text> : null}
          </View>
        ))}

        <Text style={[styles.sectionTitle, { color: theme.text }]}>Decision</Text>
        <View style={styles.decisionRow}>
          {(['closed', 'escalated'] as const).map((d) => (
            <TouchableOpacity
              key={d}
              style={[
                styles.decisionBtn,
                { borderColor: theme.border, backgroundColor: theme.card },
                decision === d && { backgroundColor: theme.primary, borderColor: theme.primary },
              ]}
              onPress={() => setDecision(d)}
            >
              <Text style={[{ color: theme.text, fontWeight: '600' }, decision === d && { color: '#fff' }]}>
                {d === 'closed' ? 'Close (Resolved)' : 'Escalate'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={[styles.label, { color: theme.text }]}>Reason / Notes *</Text>
        <TextInput
          style={[styles.textarea, { backgroundColor: theme.card, color: theme.text, borderColor: theme.border }]}
          placeholder="Explain your decision..."
          placeholderTextColor={theme.subtext}
          multiline
          value={reason}
          onChangeText={setReason}
        />

        <TouchableOpacity
          style={[styles.btn, { backgroundColor: theme.primary }]}
          onPress={handleResolve}
          disabled={loading}
        >
          {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>Submit Decision</Text>}
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16 },
  heading: { fontSize: 18, fontWeight: '600' },
  body: { padding: 16, paddingBottom: 40 },
  card: { borderWidth: 1, borderRadius: 10, padding: 14, marginBottom: 20 },
  detail: { fontSize: 14, marginBottom: 4 },
  disputeReason: { fontSize: 14, marginTop: 8, fontWeight: '500' },
  sectionTitle: { fontSize: 16, fontWeight: '600', marginBottom: 10 },
  logEntry: { borderLeftWidth: 3, paddingLeft: 12, marginBottom: 10 },
  logAction: { fontSize: 14, fontWeight: '500' },
  logMeta: { fontSize: 12, marginTop: 2 },
  decisionRow: { flexDirection: 'row', gap: 12, marginBottom: 20 },
  decisionBtn: { flex: 1, paddingVertical: 12, borderRadius: 10, borderWidth: 1.5, alignItems: 'center' },
  label: { fontSize: 14, fontWeight: '500', marginBottom: 8 },
  textarea: { borderWidth: 1, borderRadius: 10, padding: 14, height: 100, textAlignVertical: 'top', fontSize: 14, marginBottom: 20 },
  btn: { borderRadius: 10, paddingVertical: 14, alignItems: 'center' },
  btnText: { color: '#fff', fontWeight: '700', fontSize: 16 },
})
