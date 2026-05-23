import React, { useState } from 'react'
import {
  View, Text, TextInput, ScrollView, StyleSheet,
  TouchableOpacity, ActivityIndicator, SafeAreaView, Alert,
} from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { updateListing, deleteListing } from '../../services/listingService'
import { useTheme } from '../../context/ThemeContext'

export default function EditListingScreen({ route, navigation }: any) {
  const { theme } = useTheme()
  const { listing } = route.params
  const [title, setTitle] = useState(listing.title)
  const [description, setDescription] = useState(listing.description)
  const [nightlyPrice, setNightlyPrice] = useState(String(listing.nightlyPrice))
  const [cleaningFee, setCleaningFee] = useState(String(listing.cleaningFee))
  const [maxGuests, setMaxGuests] = useState(String(listing.maxGuests))
  const [houseRules, setHouseRules] = useState(listing.houseRules)
  const [isActive, setIsActive] = useState(listing.isActive)
  const [loading, setLoading] = useState(false)

  async function handleSave() {
    setLoading(true)
    try {
      await updateListing(listing.id, {
        title: title.trim(),
        description: description.trim(),
        nightlyPrice: Number(nightlyPrice),
        cleaningFee: Number(cleaningFee),
        maxGuests: Number(maxGuests),
        houseRules: houseRules.trim(),
      })
      Alert.alert('Saved', 'Listing updated.', [{ text: 'OK', onPress: () => navigation.goBack() }])
    } catch (e: any) {
      Alert.alert('Error', e.message)
    } finally {
      setLoading(false)
    }
  }

  function handleDelete() {
    Alert.alert('Delete Listing', 'Are you sure? This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive', onPress: async () => {
          setLoading(true)
          try {
            await deleteListing(listing.id)
            navigation.goBack()
          } catch (e: any) {
            Alert.alert('Error', e.message)
            setLoading(false)
          }
        },
      },
    ])
  }

  const inputStyle = [styles.input, { backgroundColor: theme.card, color: theme.text, borderColor: theme.border }]

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={22} color={theme.text} />
        </TouchableOpacity>
        <Text style={[styles.heading, { color: theme.text }]}>Edit Listing</Text>
        <TouchableOpacity onPress={() => navigation.navigate('AvailabilityCalendar', { listing })}>
          <Ionicons name="calendar-outline" size={22} color={theme.primary} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.body}>
        <Text style={[styles.label, { color: theme.text }]}>Title</Text>
        <TextInput style={inputStyle} value={title} onChangeText={setTitle} />

        <Text style={[styles.label, { color: theme.text }]}>Description</Text>
        <TextInput style={[...inputStyle, styles.textarea]} multiline value={description} onChangeText={setDescription} />

        <View style={styles.row}>
          <View style={styles.half}>
            <Text style={[styles.label, { color: theme.text }]}>Nightly Price (£)</Text>
            <TextInput style={inputStyle} keyboardType="numeric" value={nightlyPrice} onChangeText={setNightlyPrice} />
          </View>
          <View style={styles.half}>
            <Text style={[styles.label, { color: theme.text }]}>Cleaning Fee (£)</Text>
            <TextInput style={inputStyle} keyboardType="numeric" value={cleaningFee} onChangeText={setCleaningFee} />
          </View>
        </View>

        <Text style={[styles.label, { color: theme.text }]}>Max Guests</Text>
        <TextInput style={inputStyle} keyboardType="numeric" value={maxGuests} onChangeText={setMaxGuests} />

        <Text style={[styles.label, { color: theme.text }]}>House Rules</Text>
        <TextInput style={inputStyle} value={houseRules} onChangeText={setHouseRules} />

        <View style={styles.toggleRow}>
          <Text style={[styles.label, { color: theme.text }]}>Active Listing</Text>
          <TouchableOpacity
            style={[styles.toggle, { backgroundColor: isActive ? theme.primary : '#ccc' }]}
            onPress={() => { setIsActive(!isActive); updateListing(listing.id, { isActive: !isActive } as any) }}
          >
            <Text style={styles.toggleText}>{isActive ? 'ON' : 'OFF'}</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={[styles.btn, { backgroundColor: theme.primary }]} onPress={handleSave} disabled={loading}>
          {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>Save Changes</Text>}
        </TouchableOpacity>

        <TouchableOpacity style={[styles.btn, { backgroundColor: '#F44336', marginTop: 10 }]} onPress={handleDelete} disabled={loading}>
          <Text style={styles.btnText}>Delete Listing</Text>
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
  label: { fontSize: 14, fontWeight: '500', marginBottom: 6 },
  input: { borderWidth: 1, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 12, marginBottom: 14, fontSize: 14 },
  textarea: { height: 90, textAlignVertical: 'top' },
  row: { flexDirection: 'row', gap: 12 },
  half: { flex: 1 },
  toggleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  toggle: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20 },
  toggleText: { color: '#fff', fontWeight: '600' },
  btn: { borderRadius: 10, paddingVertical: 14, alignItems: 'center' },
  btnText: { color: '#fff', fontWeight: '700', fontSize: 16 },
})
