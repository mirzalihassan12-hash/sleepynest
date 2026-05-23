import React from 'react'
import { View, Text, StyleSheet, ScrollView } from 'react-native'

const STATUSES = ['Requested', 'Approved', 'Confirmed', 'Checked-In', 'Checked-Out', 'Completed']

export default function StatusTimeline({ currentStatus }: { currentStatus: string }) {
  const currentIndex = STATUSES.indexOf(currentStatus)
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.container}>
      {STATUSES.map((status, i) => (
        <View key={status} style={styles.step}>
          <View style={[styles.dot, i <= currentIndex && styles.activeDot]} />
          {i < STATUSES.length - 1 && (
            <View style={[styles.line, i < currentIndex && styles.activeLine]} />
          )}
          <Text style={[styles.label, i <= currentIndex && styles.activeLabel]}>{status}</Text>
        </View>
      ))}
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: { paddingVertical: 16 },
  step: { alignItems: 'center', marginRight: 4, width: 80 },
  dot: { width: 14, height: 14, borderRadius: 7, backgroundColor: '#ccc', marginBottom: 6 },
  activeDot: { backgroundColor: '#FF5A5F' },
  line: { position: 'absolute', top: 6, left: 47, width: 70, height: 2, backgroundColor: '#ccc' },
  activeLine: { backgroundColor: '#FF5A5F' },
  label: { fontSize: 10, textAlign: 'center', color: '#aaa' },
  activeLabel: { color: '#333', fontWeight: '600' },
})
