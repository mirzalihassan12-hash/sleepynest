import React, { useEffect, useState } from 'react'
import { View, FlatList, Text, StyleSheet, SafeAreaView } from 'react-native'
import { fetchActiveListings } from '../../services/listingService'
import PropertyCard from '../../components/PropertyCard'
import FilterBar from '../../components/FilterBar'
import LoadingSpinner from '../../components/LoadingSpinner'
import { useTheme } from '../../context/ThemeContext'
import { logoutUser } from '../../services/authService'
import { TouchableOpacity } from 'react-native'
import { Ionicons } from '@expo/vector-icons'

export default function BrowseScreen({ navigation }: any) {
  const { theme, toggle, mode } = useTheme()
  const [listings, setListings] = useState<any[]>([])
  const [filtered, setFiltered] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchActiveListings().then((data) => {
      setListings(data)
      setFiltered(data)
      setLoading(false)
    })
  }, [])

  function applyFilters({ maxPrice, maxGuests }: { maxPrice: string; maxGuests: string }) {
    let result = listings
    if (maxPrice) result = result.filter((l) => l.nightlyPrice <= Number(maxPrice))
    if (maxGuests) result = result.filter((l) => l.maxGuests >= Number(maxGuests))
    setFiltered(result)
  }

  if (loading) return <LoadingSpinner />

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.header}>
        <Text style={[styles.heading, { color: theme.text }]}>StayNest</Text>
        <View style={styles.headerActions}>
          <TouchableOpacity onPress={toggle} style={styles.iconBtn}>
            <Ionicons name={mode === 'dark' ? 'sunny' : 'moon'} size={22} color={theme.text} />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => logoutUser()} style={styles.iconBtn}>
            <Ionicons name="log-out-outline" size={22} color={theme.text} />
          </TouchableOpacity>
        </View>
      </View>
      <FilterBar onApply={applyFilters} />
      {filtered.length === 0 ? (
        <Text style={[styles.empty, { color: theme.subtext }]}>No listings found.</Text>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <PropertyCard
              listing={item}
              onPress={() => navigation.navigate('PropertyDetail', { listing: item })}
            />
          )}
          contentContainerStyle={styles.list}
        />
      )}
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, paddingBottom: 8 },
  heading: { fontSize: 24, fontWeight: '700' },
  headerActions: { flexDirection: 'row', gap: 8 },
  iconBtn: { padding: 4 },
  list: { padding: 16 },
  empty: { textAlign: 'center', marginTop: 40, fontSize: 16 },
})
