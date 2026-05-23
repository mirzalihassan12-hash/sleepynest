import React, { useState } from 'react'
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  SafeAreaView, ActivityIndicator, Alert,
} from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { submitReview } from '../../services/reviewService'
import { useAuth } from '../../context/AuthContext'
import { useTheme } from '../../context/ThemeContext'

export default function LeaveReviewScreen({ route, navigation }: any) {
  const { theme } = useTheme()
  const { user } = useAuth()
  const { booking } = route.params
  const [rating, setRating] = useState(5)
  const [comment, setComment] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit() {
    if (!comment.trim()) { Alert.alert('Error', 'Please write a comment.'); return }
    setLoading(true)
    try {
      await submitReview(booking.id, booking.listingId, user!.uid, rating, comment.trim())
      Alert.alert('Thanks!', 'Your review has been submitted.', [{ text: 'OK', onPress: () => navigation.goBack() }])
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
        <Text style={[styles.heading, { color: theme.text }]}>Leave a Review</Text>
        <View style={{ width: 22 }} />
      </View>

      <View style={styles.body}>
        <Text style={[styles.label, { color: theme.text }]}>Your Rating</Text>
        <View style={styles.stars}>
          {[1, 2, 3, 4, 5].map((star) => (
            <TouchableOpacity key={star} onPress={() => setRating(star)}>
              <Text style={[styles.star, star <= rating && styles.activeStar]}>★</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={[styles.label, { color: theme.text }]}>Your Comment</Text>
        <TextInput
          style={[styles.textarea, { backgroundColor: theme.card, color: theme.text, borderColor: theme.border }]}
          placeholder="Share your experience..."
          placeholderTextColor={theme.subtext}
          multiline
          value={comment}
          onChangeText={setComment}
        />

        <TouchableOpacity
          style={[styles.btn, { backgroundColor: theme.primary }]}
          onPress={handleSubmit}
          disabled={loading}
        >
          {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>Submit Review</Text>}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16 },
  heading: { fontSize: 18, fontWeight: '600' },
  body: { padding: 16 },
  label: { fontSize: 15, fontWeight: '500', marginBottom: 10 },
  stars: { flexDirection: 'row', gap: 8, marginBottom: 20 },
  star: { fontSize: 36, color: '#ccc' },
  activeStar: { color: '#FFD700' },
  textarea: { borderWidth: 1, borderRadius: 10, padding: 14, height: 120, textAlignVertical: 'top', fontSize: 14, marginBottom: 20 },
  btn: { borderRadius: 10, paddingVertical: 14, alignItems: 'center' },
  btnText: { color: '#fff', fontWeight: '700', fontSize: 16 },
})
