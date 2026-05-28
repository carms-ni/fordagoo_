import { CebuMap } from '@/components/cebu-map';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useLocationSharing } from '@/hooks/use-location-sharing';
import { useUserPresence } from '@/hooks/use-user-presence';
import { useAuth } from '@/hooks/useAuth';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, Image, Modal, StatusBar, StyleSheet, TextInput, TouchableOpacity, View } from 'react-native';

export default function ExploreScreen() {
  const { user } = useAuth();
  const router = useRouter();
  const userId = user?.uid || 'anonymous';
  const { isSharing, sharedLocations, startSharing, stopSharing } = useLocationSharing(
    userId,
    user?.name || user?.email || 'User',
    user?.photoURL,
    user?.isAnonymous ? 'anonymous' : (user?.role || 'student')
  );
  const { onlineUsers } = useUserPresence(
    userId,
    user?.name || user?.email || 'User',
    user?.photoURL
  );
  const [hasAgreed, setHasAgreed] = useState(false);
  const [showAgreementModal, setShowAgreementModal] = useState(false);
  const [showBoundary, setShowBoundary] = useState(true);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [selectedRoute, setSelectedRoute] = useState('Select Route');
  const [searchText, setSearchText] = useState('');
  const [zoomLevel, setZoomLevel] = useState(9);
  const [flyTo, setFlyTo] = useState<{ lat: number; lng: number } | null>(null);
  const [isSearching, setIsSearching] = useState(false);

  const handleSearch = async () => {
    const query = searchText.trim();
    if (!query) return;
    setIsSearching(true);
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json&limit=1`,
        { headers: { 'Accept-Language': 'en' } }
      );
      const data = await res.json();
      if (data && data.length > 0) {
        setFlyTo({ lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon) });
      }
    } catch (_) {}
    setIsSearching(false);
  };

  const activeCount = Object.keys(sharedLocations || {}).length;
  const onlineCount = Object.keys(onlineUsers || {}).length;

  const menuOptions = [
    { label: 'Via Kawit', type: 'route' },
    { label: 'Via Bagay', type: 'route' },
    { label: 'Both', type: 'route' },
    { label: 'None', type: 'route' },
    { label: 'Toggle Boundary', type: 'action' },
  ];

  const handleTrackLocation = () => {
    if (!hasAgreed) { setShowAgreementModal(true); return; }
    if (isSharing) {
      stopSharing();
      Alert.alert('ForDaGoo', 'Tracking stopped.');
    } else {
      startSharing();
      Alert.alert('ForDaGoo', 'You are now live on the map!');
    }
  };

  const displayName = user?.name || user?.email?.split('@')[0] || 'User';

  return (
    <ThemedView style={styles.container}>
      <StatusBar barStyle="dark-content" />

      {/* FULL SCREEN MAP — untouched */}
      <View style={styles.mapWrapper}>
        <CebuMap
          sharedLocations={sharedLocations}
          activeRoute={selectedRoute}
          showBoundary={showBoundary}
          zoomLevel={zoomLevel}
          flyTo={flyTo}
        />
      </View>

      {/* FLOATING TOP BAR — burger + zoom on left, profile on right */}
      <View style={styles.topBar}>
        {/* Left group: Burger + Zoom */}
        <View style={styles.topBarLeft}>
          {/* Burger / dropdown */}
          <View style={styles.dropdownWrapper}>
            <TouchableOpacity
              style={styles.burgerBtn}
              onPress={() => setIsDropdownOpen(!isDropdownOpen)}
            >
              <View style={styles.burgerLine} />
              <View style={styles.burgerLine} />
              <View style={styles.burgerLine} />
            </TouchableOpacity>

            {isDropdownOpen && (
              <View style={styles.dropdownList}>
                {menuOptions.map((option) => (
                  <TouchableOpacity
                    key={option.label}
                    style={[styles.dropdownItem, selectedRoute === option.label && styles.dropdownItemActive]}
                    onPress={() => {
                      if (option.type === 'route') setSelectedRoute(option.label);
                      else if (option.label === 'Toggle Boundary') setShowBoundary(!showBoundary);
                      setIsDropdownOpen(false);
                    }}
                  >
                    <ThemedText style={[styles.dropdownItemText, selectedRoute === option.label && styles.dropdownItemTextActive]}>
                      {option.label === 'Toggle Boundary'
                        ? (showBoundary ? 'Hide Boundary' : 'Show Boundary')
                        : option.label}
                    </ThemedText>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>

          {/* Zoom controls removed — user can pinch/scroll to zoom */}
        </View>

        {/* Right group: Profile */}
        <TouchableOpacity style={styles.profileArea} onPress={() => router.push('/(tabs)/profile')}>
          {user?.photoURL ? (
            <Image source={{ uri: user.photoURL }} style={styles.avatar} />
          ) : (
            <Image source={require('@/assets/images/default_System_Profile.jpg')} style={styles.avatar} />
          )}
          <ThemedText style={styles.profileName} numberOfLines={1}>{displayName}</ThemedText>
          <ThemedText style={styles.profileChevron}>▾</ThemedText>
        </TouchableOpacity>
      </View>

      {/* SEARCH BAR — absolutely centered, same width as bottom card */}
      <View style={styles.searchBar}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search location..."
          placeholderTextColor="#8E8E93"
          value={searchText}
          onChangeText={setSearchText}
          onSubmitEditing={handleSearch}
          returnKeyType="search"
        />
        <TouchableOpacity onPress={handleSearch} disabled={isSearching}>
          <ThemedText style={styles.searchIcon}>{isSearching ? '⏳' : '🔍'}</ThemedText>
        </TouchableOpacity>
      </View>

      {/* BOTTOM STATUS BAR */}
      <View style={styles.bottomBar}>
        {/* Left: Logo + title */}
        <View style={styles.bottomLogo}>
          <Image
            source={require('@/assets/images/fordagoo.png')}
            style={styles.bottomLogoImg}
            resizeMode="contain"
          />
          <View>
            <ThemedText style={styles.bottomLogoTitle}>ForDAGoo</ThemedText>
            <ThemedText style={styles.bottomLogoSub}>Tracker</ThemedText>
          </View>
        </View>

        {/* Center: counts + route */}
        <View style={styles.bottomCenter}>
          <View style={styles.statusItem}>
            <View style={[styles.statusDot, styles.activeDot]} />
            <ThemedText style={styles.statusText}>{activeCount} Active</ThemedText>
          </View>
          <View style={styles.statusItem}>
            <View style={[styles.statusDot, styles.onlineDot]} />
            <ThemedText style={styles.statusText}>{onlineCount} Online</ThemedText>
          </View>
          {selectedRoute !== 'Select Route' && (
            <View style={styles.routeTag}>
              <ThemedText style={styles.routeTagText}>📍 {selectedRoute}</ThemedText>
            </View>
          )}
        </View>

        {/* Right: Start/Stop */}
        {user?.role === 'driver' && !user?.isAnonymous ? (
          <TouchableOpacity
            style={[styles.startBtn, isSharing && styles.startBtnActive]}
            onPress={handleTrackLocation}
            activeOpacity={0.8}
          >
            <ThemedText style={styles.startBtnText}>
              {isSharing ? '⏹ Stop' : '▶ Start'}
            </ThemedText>
          </TouchableOpacity>
        ) : (
          <View style={styles.readOnlyBadge}>
            <ThemedText style={styles.readOnlyText}>
              {user?.role === 'student' ? '👁 Viewing' : '🔒 Guest'}
            </ThemedText>
          </View>
        )}
      </View>

      {/* AGREEMENT MODAL */}
      <Modal visible={showAgreementModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.agreementCard}>
            <ThemedText style={styles.agreementTitle}>Location Sharing</ThemedText>
            <ThemedText style={styles.agreementText}>
              To show your location to other students, ForDaGoo needs to collect your GPS data.
              Your location is only shared while "Sharing" is active.
            </ThemedText>
            <View style={styles.modalButtons}>
              <TouchableOpacity style={styles.cancelButton} onPress={() => setShowAgreementModal(false)}>
                <ThemedText style={styles.cancelButtonText}>Not Now</ThemedText>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.confirmButton}
                onPress={() => {
                  setHasAgreed(true);
                  setShowAgreementModal(false);
                  startSharing();
                }}
              >
                <ThemedText style={styles.confirmButtonText}>Agree & Start</ThemedText>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F2F2F7' },
  mapWrapper: { ...StyleSheet.absoluteFillObject },

  // TOP BAR
  topBar: {
    position: 'absolute',
    top: 14,
    left: 14,
    right: 14,
    zIndex: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  topBarLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  burgerBtn: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 4,
    elevation: 4,
  },
  burgerLine: {
    width: 18,
    height: 2.5,
    backgroundColor: '#3A3A3C',
    borderRadius: 2,
    marginVertical: 2,
  },
  zoomGroup: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 4,
    elevation: 4,
  },
  zoomBtn: {
    width: 40,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  zoomDivider: {
    width: 1,
    height: 24,
    backgroundColor: '#E5E5EA',
    alignSelf: 'center',
  },
  zoomText: {
    fontSize: 20,
    color: '#3A3A3C',
    fontWeight: '400',
    lineHeight: 24,
  },
  // Search bar — absolutely centered, same width as bottom card
  searchBar: {
    position: 'absolute',
    top: 14,
    left: '50%',
    transform: [{ translateX: '-50%' }] as any,
    zIndex: 21,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    paddingHorizontal: 14,
    height: 44,
    width: 320,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 4,
    elevation: 4,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: '#1C1C1E',
  },
  searchIcon: { fontSize: 14, marginLeft: 6 },
  profileArea: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    paddingHorizontal: 10,
    paddingVertical: 6,
    gap: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 4,
    elevation: 4,
    maxWidth: 160,
  },
  avatar: { width: 30, height: 30, borderRadius: 15 },
  profileName: { fontSize: 13, fontWeight: '600', color: '#1C1C1E', maxWidth: 90 },
  profileChevron: { fontSize: 11, color: '#8E8E93' },
  dropdownWrapper: { zIndex: 30 },
  dropdownList: {
    position: 'absolute',
    top: 52,
    left: 0,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    width: 160,
    padding: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 10,
  },
  dropdownItem: { padding: 12, borderRadius: 8, marginVertical: 2 },
  dropdownItemActive: { backgroundColor: '#007AFF' },
  dropdownItemText: { color: '#3A3A3C', fontSize: 14, fontWeight: '500' },
  dropdownItemTextActive: { color: '#FFFFFF', fontWeight: 'bold' },

  // BOTTOM FLOATING CARD
  bottomBar: {
    position: 'absolute',
    bottom: 20,           // spacing from bottom edge — doesn't hug
    alignSelf: 'center',
    left: '50%',
    transform: [{ translateX: '-50%' }] as any,
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    gap: 12,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 12,
    zIndex: 20,
    minWidth: 320,
    maxWidth: 560,
  },
  bottomLogo: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  bottomLogoImg: { width: 36, height: 36 },
  bottomLogoTitle: { fontSize: 13, fontWeight: '800', color: '#F56476', lineHeight: 16 },
  bottomLogoSub: { fontSize: 10, color: '#8E8E93', fontWeight: '500' },
  bottomCenter: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 10,
  },
  statusItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  statusDot: { width: 8, height: 8, borderRadius: 4 },
  activeDot: { backgroundColor: '#34C759' },
  onlineDot: { backgroundColor: '#007AFF' },
  statusText: { fontSize: 12, color: '#3A3A3C', fontWeight: '600' },
  routeTag: {
    backgroundColor: '#F2F2F7',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  routeTagText: { fontSize: 11, color: '#3A3A3C', fontWeight: '500' },
  startBtn: {
    backgroundColor: '#F56476',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
    shadowColor: '#F56476',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.35,
    shadowRadius: 6,
    elevation: 6,
  },
  startBtnActive: { backgroundColor: '#34A853' },
  startBtnText: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 14 },
  readOnlyBadge: {
    backgroundColor: '#F2F2F7',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
  },
  readOnlyText: { fontSize: 12, color: '#8E8E93', fontWeight: '600' },

  // MODALS
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  agreementCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 24,
    width: '90%',
    maxWidth: 450,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
  },
  agreementTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1C1C1E',
    marginBottom: 12,
    textAlign: 'center',
  },
  agreementText: {
    fontSize: 13,
    lineHeight: 19,
    color: '#3A3A3C',
    textAlign: 'center',
    marginBottom: 20,
  },
  modalButtons: { flexDirection: 'row', justifyContent: 'space-between', gap: 10 },
  cancelButton: { flex: 1, padding: 12, alignItems: 'center' },
  cancelButtonText: { fontSize: 14, color: '#8E8E93', fontWeight: 'bold' },
  confirmButton: {
    flex: 2,
    backgroundColor: '#F56476',
    padding: 12,
    borderRadius: 10,
    alignItems: 'center',
    shadowColor: '#F56476',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
  },
  confirmButtonText: { fontSize: 14, color: 'white', fontWeight: 'bold' },
});
