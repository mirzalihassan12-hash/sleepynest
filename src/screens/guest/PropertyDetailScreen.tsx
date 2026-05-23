import React, { useEffect, useState } from 'react'
import {
  View, Text, ScrollView, Image, StyleSheet,
  TouchableOpacity, SafeAreaView,
} from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { fetchListingReviews } from '../../services/reviewService'
import ReviewCard from '../../components/ReviewCard'
import LoadingSpinner from '../../components/LoadingSpinner'
import { useTheme } from '../../context/ThemeContext'
import { formatDate } from '../../utils/dateHelpers'

export default function PropertyDetailScreen({ route, navigation }: any) {
  const { theme } = useTheme()
  const { listing } = route.params
  const [reviews, setReviews] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchListingReviews(listing.id).then((data) => {
      setReviews(data)
      setLoading(false)
    })
  }, [])

  const avgRating = reviews.length
    ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
    : null

  if (loading) return <LoadingSpinner />

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <ScrollView>
        {listing.images?.[0] ? (
          <Image source={{ uri: listing.images[0] }} style={styles.image} />
        ) : (
          <View style={[styles.image, { backgroundColor: '#ddd' }]} />
        )}

        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={22} color="#fff" />
        </TouchableOpacity>

        <View style={[styles.content, { backgroundColor: theme.background }]}>
          <Text style={[styles.title, { color: theme.text }]}>{listing.title}</Text>
          <View style={styles.row}>
            <Text style={[styles.price, { color: theme.primary }]}>£{listing.nightlyPrice}/night</Text>
            {avgRating && (
              <Text style={[styles.rating, { color: theme.text }]}>★ {avgRating} ({reviews.length})</Text>
            )}
          </View>

          <Text style={[styles.sectionTitle, { color: theme.text }]}>About</Text>
          <Text style={[styles.desc, { color: theme.subtext }]}>{listing.description}</Text>

          <Text style={[styles.sectionTitle, { color: theme.text }]}>Details</Text>
          <Text style={[styles.detail, { color: theme.subtext }]}>Max guests: {listing.maxGuests}</Text>
          <Text style={[styles.detail, { color: theme.subtext }]}>Cleaning fee: £{listing.cleaningFee}</Text>
          <Text style={[styles.detail, { color: theme.subtext }]}>
            Available: {formatDate(listing.availableDates?.from)} – {formatDate(listing.availableDates?.to)}
          </Text>
          <Text style={[styles.detail, { color: theme.subtext }]}>Policy: {listing.cancellationPolicy}</Text>
          <Text style={[styles.detail, { color: theme.subtext }]}>Rules: {listing.houseRules}</Text>

          <Text style={[styles.sectionTitle, { color: theme.text }]}>Amenities</Text>
          <View style={styles.amenities}>
            {(listing.amenities || []).map((a: string) => (
              <View key={a} style={[styles.chip, { backgroundColor: theme.card, borderColor: theme.border }]}>
                <Text style={{ color: theme.text, fontSize: 13 }}>{a}</Text>
              </View>
            ))}
          </View>

          <Text style={[styles.sectionTitle, { color: theme.text }]}>Reviews</Text>
          {reviews.length === 0 ? (
            <Text style={{ color: theme.subtext }}>No reviews yet.</Text>
          ) : (
            reviews.map((r) => <ReviewCard key={r.id} review={r} />)
          )}
        </View>
      </ScrollView>

      <View style={[styles.footer, { backgroundColor: theme.card, borderTopColor: theme.border }]}>
        <TouchableOpacity
          style={[styles.bookBtn, { backgroundColor: theme.primary }]}
          onPress={() => navigation.navigate('BookingRequest', { listing })}
        >
          <Text style={styles.bookBtnText}>Request Booking</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  image: { width: '100%', height: 260 },
  backBtn: { position: 'absolute', top: 12, left: 12, backgroundColor: 'rgba(0,0,0,0.4)', borderRadius: 20, padding: 6 },
  content: { padding: 16 },
  title: { fontSize: 22, fontWeight: '700', marginBottom: 8 },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 16 },
  price: { fontSize: 18, fontWeight: '600' },
  rating: { fontSize: 16 },
  sectionTitle: { fontSize: 16, fontWeight: '600', marginTop: 16, marginBottom: 6 },
  desc: { fontSize: 14, lineHeight: 22 },
  detail: { fontSize: 14, marginBottom: 4 },
  amenities: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 8 },
  chip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16, borderWidth: 1 },
  footer: { padding: 16, borderTopWidth: 1 },
  bookBtn: { borderRadius: 10, paddingVertical: 14, alignItems: 'center' },
  bookBtnText: { color: '#fff', fontWeight: '700', fontSize: 16 },
})
