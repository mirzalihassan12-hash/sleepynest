import React from 'react'
import { View, Text, StyleSheet } from 'react-native'
import { formatDate } from '../utils/dateHelpers'

export default function ReviewCard({ review }: { review: any }) {
  return (
    <View style={styles.card}>
      <View style={styles.row}>
        <Text style={styles.stars}>{'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}</Text>
        <Text style={styles.date}>{formatDate(review.createdAt)}</Text>
      </View>
      <Text style={styles.comment}>{review.comment}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  card: { backgroundColor: '#f9f9f9', padding: 12, borderRadius: 8, marginBottom: 10 },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  stars: { color: '#FFD700', fontSize: 16 },
  date: { fontSize: 12, color: '#999' },
  comment: { fontSize: 14, color: '#444' },
})
