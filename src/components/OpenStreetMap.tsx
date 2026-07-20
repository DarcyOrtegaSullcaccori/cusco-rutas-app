import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { WebView } from 'react-native-webview';
import * as Location from 'expo-location';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme';
import { currentLocation } from '../data/mock';

interface Props {
  /** Opcional: el mapa llena su contenedor (flex) si no se pasan medidas. */
  width?: number;
  height?: number;
}

/** HTML con Leaflet + OpenStreetMap centrado en unas coordenadas. */
function buildHtml(lat: number, lng: number): string {
  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
  <style>
    html, body, #map { height: 100%; margin: 0; padding: 0; background: #EAF0E6; }
    .leaflet-control-attribution { font-size: 9px; }
  </style>
</head>
<body>
  <div id="map"></div>
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  <script>
    var map = L.map('map', { zoomControl: false, attributionControl: true }).setView([${lat}, ${lng}], 16);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap'
    }).addTo(map);

    var marker = L.circleMarker([${lat}, ${lng}], {
      radius: 9, color: '#FFFFFF', weight: 3, fillColor: '#1F4E79', fillOpacity: 1
    }).addTo(map);
    var accuracy = L.circle([${lat}, ${lng}], {
      radius: 60, color: '#1F4E79', weight: 1, fillColor: '#1F4E79', fillOpacity: 0.10
    }).addTo(map);

    window.setPos = function (lat, lng) {
      marker.setLatLng([lat, lng]);
      accuracy.setLatLng([lat, lng]);
      map.setView([lat, lng]);
    };
  </script>
</body>
</html>`;
}

/**
 * Mapa real con OpenStreetMap (Leaflet dentro de un WebView) que sigue la
 * ubicación del dispositivo con expo-location. Funciona en Expo Go, sin API key.
 * Si no hay permiso o ubicación, cae de vuelta a la ubicación de ejemplo.
 */
export default function OpenStreetMap(_props: Props) {
  const webRef = useRef<WebView>(null);
  const [coords, setCoords] = useState({
    lat: currentLocation.lat,
    lng: currentLocation.lng,
  });
  const [denied, setDenied] = useState(false);

  // HTML construido una sola vez con la posición inicial; las actualizaciones
  // se envían por injectJavaScript para no recargar el mapa.
  const html = useMemo(() => buildHtml(coords.lat, coords.lng), []);

  const pushPos = (lat: number, lng: number) => {
    webRef.current?.injectJavaScript(
      `window.setPos && window.setPos(${lat}, ${lng}); true;`
    );
  };

  useEffect(() => {
    let sub: Location.LocationSubscription | undefined;
    let cancelled = false;

    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        if (!cancelled) setDenied(true);
        return;
      }
      try {
        const pos = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });
        if (cancelled) return;
        const c = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setCoords(c);
        pushPos(c.lat, c.lng);
      } catch {
        // Sin fix de GPS: se mantiene la ubicación de ejemplo.
      }

      sub = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.Balanced,
          distanceInterval: 5,
          timeInterval: 3000,
        },
        (p) => {
          const c = { lat: p.coords.latitude, lng: p.coords.longitude };
          setCoords(c);
          pushPos(c.lat, c.lng);
        }
      );
    })();

    return () => {
      cancelled = true;
      sub?.remove();
    };
  }, []);

  return (
    <View style={styles.fill}>
      <WebView
        ref={webRef}
        originWhitelist={['*']}
        source={{ html }}
        style={styles.fill}
        scrollEnabled={false}
        onLoadEnd={() => pushPos(coords.lat, coords.lng)}
        startInLoadingState
        renderLoading={() => (
          <View style={styles.center}>
            <ActivityIndicator color={colors.navy} />
          </View>
        )}
      />

      {denied && (
        <View style={styles.deniedBadge}>
          <Ionicons name="location-outline" size={14} color={colors.muted} />
          <Text style={styles.deniedText}>Ubicación desactivada</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  fill: {
    flex: 1,
    backgroundColor: '#EAF0E6',
  },
  center: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#EAF0E6',
  },
  deniedBadge: {
    position: 'absolute',
    top: 12,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.94)',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  deniedText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.muted,
  },
});
