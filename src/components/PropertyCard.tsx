import React from 'react'
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native'

interface Props {
  listing: any
  onPress: () => void
}

export default function PropertyCard({ listing, onPress }: Props) {
  return (
    <TouchableOpacity style={styles.card} onPress={onPress}>
      {listing.images?.[0] ? (
        <Image source={{ uri: listing.images[0] }} style={styles.image} />
      ) : (
        <View style={[styles.image, styles.placeholder]} />
      )}
      <View style={styles.info}>
        <Text style={styles.title} numberOfLines={1}>{listing.title}</Text>
        <Text style={styles.price}>£{listing.nightlyPrice} / night</Text>
        <Text style={styles.guests}>Up to {listing.maxGuests} guests</Text>
      </View>
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  card: { backgroundColor: '#fff', borderRadius: 10, marginBottom: 16, elevation: 2, shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 4 },
  image: { width: '100%', height: 160, borderTopLeftRadius: 10, borderTopRightRadius: 10 },
  placeholder: { backgroundColor: '#e0e0e0' },
  info: { padding: 12 },
  title: { fontSize: 16, fontWeight: '600', marginBottom: 4 },
  price: { fontSize: 14, color: '#FF5A5F', fontWeight: '500' },
  guests: { fontSize: 12, color: '#888', marginTop: 2 },
})
