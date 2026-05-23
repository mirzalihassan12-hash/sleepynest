import React, { useState } from 'react'
import {
  View, Text, TextInput, ScrollView, StyleSheet,
  TouchableOpacity, ActivityIndicator, SafeAreaView, Alert, Image,
} from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import * as ImagePicker from 'expo-image-picker'
import { createListing } from '../../services/listingService'
import { useAuth } from '../../context/AuthContext'
import { useTheme } from '../../context/ThemeContext'

const AMENITY_OPTIONS = ['WiFi', 'Kitchen', 'Parking', 'TV', 'Washer', 'Air Conditioning', 'Gym', 'Pool']

export default function CreateListingScreen({ navigation }: any) {
  const { theme } = useTheme()
  const { user } = useAuth()
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [nightlyPrice, setNightlyPrice] = useState('')
  const [cleaningFee, setCleaningFee] = useState('')
  const [maxGuests, setMaxGuests] = useState('')
  const [amenities, setAmenities] = useState<string[]>([])
  const [availFrom, setAvailFrom] = useState('')
  const [availTo, setAvailTo] = useState('')
  const [cancellationPolicy, setCancellationPolicy] = useState('Flexible')
  const [houseRules, setHouseRules] = useState('')
  const [images, setImages] = useState<string[]>([])
  const [loading, setLoading] = useState(false)

  async function pickImage() {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsMultipleSelection: true,
      quality: 0.7,
    })
    if (!result.canceled) {
      setImages((prev) => [...prev, ...result.assets.map((a) => a.uri)])
    }
  }

  function toggleAmenity(a: string) {
    setAmenities((prev) => prev.includes(a) ? prev.filter((x) => x !== a) : [...prev, a])
  }

  async function handleCreate() {
    if (!title || !description || !nightlyPrice || !maxGuests || !availFrom || !availTo) {
      Alert.alert('Error', 'Please fill all required fields.'); return
    }
    setLoading(true)
    try {
      await createListing(user!.uid, {
        title: title.trim(),
        description: description.trim(),
        nightlyPrice: Number(nightlyPrice),
        cleaningFee: Number(cleaningFee) || 0,
        maxGuests: Number(maxGuests),
        amenities,
        availableDates: { from: availFrom, to: availTo },
        cancellationPolicy,
        houseRules: houseRules.trim(),
      }, images)
      Alert.alert('Success', 'Listing created!', [{ text: 'OK', onPress: () => navigation.goBack() }])
    } catch (e: any) {
      Alert.alert('Error', e.message)
    } finally {
      setLoading(false)
    }
  }

  const inputStyle = [styles.input, { backgroundColor: theme.card, color: theme.text, borderColor: theme.border }]

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={22} color={theme.text} />
        </TouchableOpacity>
        <Text style={[styles.heading, { color: theme.text }]}>Create Listing</Text>
        <View style={{ width: 22 }} />
      </View>

      <ScrollView contentContainerStyle={styles.body}>
        <Text style={[styles.label, { color: theme.text }]}>Title *</Text>
        <TextInput style={inputStyle} placeholder="e.g. Cosy Studio in Northampton" placeholderTextColor={theme.subtext} value={title} onChangeText={setTitle} />

        <Text style={[styles.label, { color: theme.text }]}>Description *</Text>
        <TextInput style={[...inputStyle, styles.textarea]} placeholder="Describe your property..." placeholderTextColor={theme.subtext} multiline value={description} onChangeText={setDescription} />

        <View style={styles.row}>
          <View style={styles.half}>
            <Text style={[styles.label, { color: theme.text }]}>Nightly Price (£) *</Text>
            <TextInput style={inputStyle} keyboardType="numeric" placeholder="80" placeholderTextColor={theme.subtext} value={nightlyPrice} onChangeText={setNightlyPrice} />
          </View>
          <View style={styles.half}>
            <Text style={[styles.label, { color: theme.text }]}>Cleaning Fee (£)</Text>
            <TextInput style={inputStyle} keyboardType="numeric" placeholder="20" placeholderTextColor={theme.subtext} value={cleaningFee} onChangeText={setCleaningFee} />
          </View>
        </View>

        <Text style={[styles.label, { color: theme.text }]}>Max Guests *</Text>
        <TextInput style={inputStyle} keyboardType="numeric" placeholder="2" placeholderTextColor={theme.subtext} value={maxGuests} onChangeText={setMaxGuests} />

        <Text style={[styles.label, { color: theme.text }]}>Available From (YYYY-MM-DD) *</Text>
        <TextInput style={inputStyle} placeholder="2026-06-01" placeholderTextColor={theme.subtext} value={availFrom} onChangeText={setAvailFrom} />

        <Text style={[styles.label, { color: theme.text }]}>Available To (YYYY-MM-DD) *</Text>
        <TextInput style={inputStyle} placeholder="2026-08-31" placeholderTextColor={theme.subtext} value={availTo} onChangeText={setAvailTo} />

        <Text style={[styles.label, { color: theme.text }]}>Cancellation Policy</Text>
        <TextInput style={inputStyle} placeholder="Flexible" placeholderTextColor={theme.subtext} value={cancellationPolicy} onChangeText={setCancellationPolicy} />

        <Text style={[styles.label, { color: theme.text }]}>House Rules</Text>
        <TextInput style={inputStyle} placeholder="No smoking, no pets..." placeholderTextColor={theme.subtext} value={houseRules} onChangeText={setHouseRules} />

        <Text style={[styles.label, { color: theme.text }]}>Amenities</Text>
        <View style={styles.amenities}>
          {AMENITY_OPTIONS.map((a) => (
            <TouchableOpacity
              key={a}
              style={[styles.chip, { borderColor: theme.border, backgroundColor: theme.card }, amenities.includes(a) && { backgroundColor: theme.primary, borderColor: theme.primary }]}
              onPress={() => toggleAmenity(a)}
            >
              <Text style={[{ color: theme.text }, amenities.includes(a) && { color: '#fff' }]}>{a}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={[styles.label, { color: theme.text }]}>Photos</Text>
        <TouchableOpacity style={[styles.photoBtn, { borderColor: theme.border }]} onPress={pickImage}>
          <Ionicons name="camera-outline" size={20} color={theme.subtext} />
          <Text style={{ color: theme.subtext, marginLeft: 8 }}>Add Photos</Text>
        </TouchableOpacity>
        <View style={styles.imageRow}>
          {images.map((uri, i) => (
            <Image key={i} source={{ uri }} style={styles.previewImg} />
          ))}
        </View>

        <TouchableOpacity style={[styles.btn, { backgroundColor: theme.primary }]} onPress={handleCreate} disabled={loading}>
          {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>Create Listing</Text>}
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
  amenities: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
  chip: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 16, borderWidth: 1 },
  photoBtn: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderStyle: 'dashed', borderRadius: 10, padding: 14, marginBottom: 12 },
  imageRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
  previewImg: { width: 80, height: 80, borderRadius: 8 },
  btn: { borderRadius: 10, paddingVertical: 14, alignItems: 'center', marginTop: 8 },
  btnText: { color: '#fff', fontWeight: '700', fontSize: 16 },
})
