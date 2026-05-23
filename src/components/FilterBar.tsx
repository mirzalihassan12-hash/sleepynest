import React, { useState } from 'react'
import { View, Text, TextInput, StyleSheet, TouchableOpacity } from 'react-native'

interface Filters {
  maxPrice: string
  maxGuests: string
}

interface Props {
  onApply: (filters: Filters) => void
}

export default function FilterBar({ onApply }: Props) {
  const [maxPrice, setMaxPrice] = useState('')
  const [maxGuests, setMaxGuests] = useState('')

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.input}
        placeholder="Max price (£)"
        keyboardType="numeric"
        value={maxPrice}
        onChangeText={setMaxPrice}
      />
      <TextInput
        style={styles.input}
        placeholder="Guests"
        keyboardType="numeric"
        value={maxGuests}
        onChangeText={setMaxGuests}
      />
      <TouchableOpacity style={styles.btn} onPress={() => onApply({ maxPrice, maxGuests })}>
        <Text style={styles.btnText}>Filter</Text>
      </TouchableOpacity>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flexDirection: 'row', padding: 12, backgroundColor: '#f5f5f5', gap: 8 },
  input: { flex: 1, backgroundColor: '#fff', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 8, borderWidth: 1, borderColor: '#ddd' },
  btn: { backgroundColor: '#FF5A5F', paddingHorizontal: 16, borderRadius: 8, justifyContent: 'center' },
  btnText: { color: '#fff', fontWeight: '600' },
})
