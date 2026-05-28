import L from 'leaflet';
import { useEffect, useRef, useState } from 'react';
import { MapContainer, Marker, Polygon, Polyline, Popup, TileLayer, useMap } from 'react-leaflet';
import { StyleSheet, View } from 'react-native';
import { SharedLocation } from '../hooks/use-location-sharing';

delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

interface CebuMapProps {
  sharedLocations?: Record<string, SharedLocation>;
  activeRoute?: string;
  showBoundary?: boolean;
  zoomLevel?: number;
  flyTo?: { lat: number; lng: number } | null;
}

// Inner component that has access to the map instance
function MapController({ zoomLevel, flyTo }: { zoomLevel?: number; flyTo?: { lat: number; lng: number } | null }) {
  const map = useMap();
  const prevZoom = useRef<number | undefined>(undefined);

  useEffect(() => {
    if (zoomLevel !== undefined && zoomLevel !== prevZoom.current) {
      prevZoom.current = zoomLevel;
      map.setZoom(zoomLevel);
    }
  }, [zoomLevel, map]);

  useEffect(() => {
    if (flyTo) {
      map.flyTo([flyTo.lat, flyTo.lng], 14, { duration: 1.2 });
    }
  }, [flyTo, map]);

  return null;
}

export function CebuMap({ sharedLocations, activeRoute = 'Select Route', showBoundary = true, zoomLevel, flyTo }: CebuMapProps) {
  // Resolve local asset URLs for use inside Leaflet divIcon HTML strings
  // We use a simple approach: import the assets as module URLs (webpack/metro handles this on web)
  const [iconUris, setIconUris] = useState({
    driver: '',
    student: '',
    defaultProfile: '',
  });

  useEffect(() => {
    // On web, require() returns the hashed asset URL directly
    try {
      const driverUrl = (require('../assets/images/driver_icon.png') as any);
      const studentUrl = (require('../assets/images/student_icon.jpg') as any);
      const defaultUrl = (require('../assets/images/default_System_Profile.jpg') as any);
      setIconUris({
        driver: typeof driverUrl === 'string' ? driverUrl : driverUrl?.uri || '',
        student: typeof studentUrl === 'string' ? studentUrl : studentUrl?.uri || '',
        defaultProfile: typeof defaultUrl === 'string' ? defaultUrl : defaultUrl?.uri || '',
      });
    } catch (_) {}
  }, []);
  // Load Leaflet CSS dynamically
  useEffect(() => {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
    link.integrity = 'sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=';
    link.crossOrigin = '';
    document.head.appendChild(link);

    return () => {
      document.head.removeChild(link);
    };
  }, []);

  // Routes data - [latitude, longitude] format for Leaflet
  const KAWIT_ROUTE: [number, number][] = [
    [10.31099, 123.92085], [10.32573, 123.93788], [10.33863, 123.95499],
    [10.38729, 124.00120], [10.52128, 124.02924], [10.72555, 124.01415],
    [10.95713, 123.96174], [11.04627, 124.00156], [11.06294, 123.97032],
    [11.0800, 123.97457], [11.09339, 123.96564], [11.18564, 123.94558],
    [11.21172, 123.96893], [11.22440, 123.99091], [11.24673, 124.00167],
  ];

  const BAGAY_ROUTE: [number, number][] = [
    [10.311349, 123.921219], [10.310922, 123.921549], [10.314635, 123.9261571],
    [10.315311, 123.925653], [10.316134, 123.924429], [10.317991, 123.925331],
    [10.320440, 123.925964], [10.321222, 123.925749], [10.323079, 123.924429],
    [10.328990, 123.931028], [10.338967, 123.945137], [10.339898, 123.946265],
    [10.340741, 123.946891], [10.341493, 123.947265], [10.342768, 123.947632],
    [10.344218, 123.947622], [10.352920, 123.949740], [10.356369, 123.950124],
    [10.361271, 123.949675], [10.364345, 123.950163], [10.368841, 123.953059],
    [10.370424, 123.953209], [10.374181, 123.955227], [10.375574, 123.956397],
    [10.376228, 123.957556], [10.376376, 123.958940], [10.376573, 123.960122],
    [10.376956, 123.961482], [10.378990, 123.964274], [10.380710, 123.967911],
    [10.381189, 123.969672], [10.381817, 123.970639], [10.383986, 123.973450],
    [10.385558, 123.976454], [10.386962, 123.978160], [10.392747, 123.984307],
    [10.394674, 123.986043], [10.396410, 123.987737], [10.400565, 123.990290],
    [10.401356, 123.991251], [10.400750, 123.996005], [10.399233, 123.999908],
    [10.399473, 124.000205], [10.408664, 123.997673], [10.415467, 123.997231],
    [10.422962, 123.998272], [10.431767, 124.004241], [10.434454, 124.006916],
    [10.436288, 124.008426], [10.438785, 124.009012], [10.442096, 124.009583],
    [10.446989, 124.010049], [10.451638, 124.012146], [10.459293, 124.014594],
    [10.468582, 124.017375], [10.480046, 124.021486], [10.481719, 124.022478],
    [10.483546, 124.024107], [10.487508, 124.026831], [10.495399, 124.030856],
    [10.503931, 124.031205], [10.506526, 124.030339], [10.509502, 124.027549],
    [10.510445, 124.026940], [10.519269, 124.028538], [10.520968, 124.029311],
    [10.521345, 124.029248], [10.525169, 124.024372], [10.526681, 124.023930],
    [10.527324, 124.024039], [10.530091, 124.025136], [10.531042, 124.025326],
    [10.532618, 124.025275], [10.568392, 124.020723], [10.581218, 124.018089],
    [10.583307, 124.017404], [10.588803, 124.017833], [10.591685, 124.018243],
    [10.594105, 124.018778], [10.597118, 124.020038], [10.597707, 124.020458],
    [10.599371, 124.021629], [10.604377, 124.023030], [10.606801, 124.024199],
    [10.607386, 124.025156], [10.615343, 124.027348], [10.618523, 124.027322],
    [10.623280, 124.026209], [10.626620, 124.026718], [10.630377, 124.027633],
    [10.631213, 124.028267], [10.631809, 124.028299], [10.632181, 124.027874],
    [10.632761, 124.027898], [10.633176, 124.028314], [10.633837, 124.028358],
    [10.634634, 124.027548], [10.635416, 124.027026], [10.635660, 124.026436],
    [10.637451, 124.025469], [10.639423, 124.025001], [10.643742, 124.025272],
    [10.645105, 124.025914], [10.647887, 124.025526], [10.650544, 124.024109],
    [10.654101, 124.022213], [10.660528, 124.020344], [10.664204, 124.020838],
    [10.667845, 124.020997], [10.671345, 124.020160], [10.673003, 124.019339],
    [10.675527, 124.017553], [10.676290, 124.017003], [10.677156, 124.016992],
    [10.678244, 124.016273], [10.679047, 124.016215], [10.679963, 124.015885],
    [10.684393, 124.015205], [10.689622, 124.015302], [10.691731, 124.014226],
    [10.695056, 124.014044], [10.697680, 124.013092], [10.698956, 124.011995],
    [10.701375, 124.011428], [10.710416, 124.013933], [10.711005, 124.013750],
    [10.712695, 124.012098], [10.713346, 124.011712], [10.717359, 124.011084],
    [10.722239, 124.012550], [10.723913, 124.014195], [10.725073, 124.014698],
    [10.726728, 124.014331], [10.730151, 124.012124], [10.736845, 124.009767],
    [10.740400, 124.009195], [10.742788, 124.006606], [10.743951, 124.006604],
    [10.748286, 124.004234], [10.752089, 124.004202], [10.753352, 124.003665],
    [10.754278, 124.004153], [10.755187, 124.004059], [10.756501, 124.003234],
    [10.756912, 124.003157], [10.756977, 124.003201], [10.759632, 124.004635],
    [10.761911, 124.005454], [10.762577, 124.005523], [10.764331, 124.006372],
    [10.765042, 124.006494], [10.767799, 124.005488], [10.772304, 124.006258],
    [10.773027, 124.006003], [10.773250, 124.005586], [10.773387, 124.004943],
    [10.773619, 124.004664], [10.774481, 124.004369], [10.774599, 124.003355],
    [10.775062, 124.002720], [10.775866, 124.002741], [10.776196, 124.003372],
    [10.777214, 124.002752], [10.778222, 124.002645], [10.778374, 124.002087],
    [10.779283, 124.001595], [10.780182, 124.000377], [10.781594, 123.999431],
    [10.782399, 123.997956], [10.783675, 123.997590], [10.784864, 123.997388],
    [10.785364, 123.996319], [10.785923, 123.995832], [10.787168, 123.996093],
    [10.788038, 123.996487], [10.788896, 123.996443], [10.792481, 123.996235],
    [10.793147, 123.995711], [10.794113, 123.996017], [10.795122, 123.994902],
    [10.796420, 123.994607], [10.796270, 123.993373], [10.798886, 123.992961],
    [10.800024, 123.993385], [10.801595, 123.993380], [10.803141, 123.992352],
    [10.806151, 123.993213], [10.809580, 123.991654], [10.813230, 123.988963],
    [10.814084, 123.986485], [10.815952, 123.986173], [10.81844, 123.98661],
    [10.82068, 123.98554], [10.82312, 123.98483], [10.82527, 123.98543],
    [10.82676, 123.98541], [10.827950, 123.985884], [10.83084, 123.98552],
    [10.83228, 123.98498], [10.833554, 123.984832], [10.834420, 123.984237],
    [10.838668, 123.983609], [10.83933, 123.982836], [10.839894, 123.981538],
    [10.841381, 123.980724], [10.842514, 123.980973], [10.847008, 123.980550],
    [10.847799, 123.981028], [10.849011, 123.980799], [10.850462, 123.980203],
    [10.852243, 123.980359], [10.853159, 123.980437], [10.853630, 123.981545],
    [10.854152, 123.982103], [10.855152, 123.982220], [10.856729, 123.981565],
    [10.858205, 123.981571], [10.860254, 123.980595], [10.861244, 123.979616],
    [10.862774, 123.979158], [10.864216, 123.979107], [10.869075, 123.977682],
    [10.870016, 123.978047], [10.871547, 123.978023], [10.872563, 123.977731],
    [10.873336, 123.978076], [10.875522, 123.976968], [10.876387, 123.976957],
    [10.876811, 123.977128], [10.877991, 123.977119], [10.879602, 123.976467],
    [10.880154, 123.9754972], [10.880615, 123.975285], [10.882168, 123.975123],
    [10.887065, 123.973669], [10.890990, 123.973573], [10.892461, 123.972472],
    [10.897171, 123.970053], [10.897885, 123.968793], [10.899902, 123.968495],
    [10.901325, 123.967714], [10.902093, 123.967140], [10.904464, 123.967062],
    [10.905617, 123.969706], [10.907092, 123.971729], [10.90777, 123.971932],
    [10.908914, 123.971546], [10.910147, 123.971637], [10.910869, 123.970919],
    [10.910252, 123.969057], [10.910469, 123.968561], [10.914746, 123.966291],
    [10.915452, 123.963153], [10.916747, 123.962220], [10.920888, 123.964726],
    [10.922296, 123.964539], [10.923471, 123.963566], [10.929130, 123.962162],
    [10.929928, 123.960346], [10.933290, 123.961318], [10.93573, 123.963192],
    [10.936450, 123.965900], [10.939460, 123.966326], [10.940630, 123.965270],
    [10.943172, 123.964486], [10.946332, 123.965389], [10.947436, 123.964759],
    [10.949710, 123.964759], [10.955746, 123.961250], [10.957134, 123.961659],
    [10.958856, 123.960961], [10.960060, 123.962454], [10.961956, 123.963312],
    [10.962989, 123.962990], [10.967370, 123.963290], [10.968950, 123.963870],
    [10.971626, 123.967539], [10.973121, 123.967603], [10.975017, 123.968505],
    [10.975502, 123.969363], [10.979507, 123.971420], [10.982036, 123.974414],
    [10.986244, 123.974508], [10.988516, 123.976929], [10.990500, 123.978224],
    [10.995043, 123.979053], [10.998862, 123.981505], [11.00200, 123.983238],
    [11.003033, 123.985115], [11.002791, 123.986070], [11.003623, 123.987562],
    [11.007450, 123.988164], [11.009195, 123.988947], [11.016966, 123.994613],
    [11.025522, 123.998868], [11.040713, 124.003125], [11.045419, 124.002738],
    [11.046262, 124.002830], [11.045431, 124.000276], [11.045393, 123.999755],
    [11.045936, 123.998125], [11.046050, 123.996306], [11.048245, 123.992679],
    [11.051622, 123.988090], [11.052134, 123.986491], [11.053694, 123.984882],
    [11.060813, 123.974973], [11.062470, 123.972165], [11.065898, 123.971879],
    [11.075924, 123.973288], [11.079160, 123.974562], [11.081588, 123.975789],
    [11.088161, 123.980475], [11.109986, 123.984505], [11.135924, 124.001244],
    [11.141637, 124.003378], [11.147561, 124.003639], [11.149716, 124.004984],
    [11.155470, 124.005314], [11.157129, 124.004010], [11.159330, 124.003016],
    [11.161990, 124.003991], [11.163110, 124.003594], [11.163477, 124.002113],
    [11.164475, 124.001521], [11.164995, 123.999665], [11.16604, 123.999060],
    [11.168664, 123.998955], [11.17015, 123.998335], [11.173086, 123.999614],
    [11.175523, 123.999650], [11.178368, 124.001994], [11.179068, 124.001936],
    [11.180065, 124.000760], [11.181741, 124.000760], [11.183687, 124.002771],
    [11.184668, 124.004428], [11.184321, 124.005544], [11.184778, 124.007180],
    [11.189139, 124.009675], [11.197873, 124.012797], [11.200326, 124.014629],
    [11.207067, 124.016554], [11.222152, 124.014948], [11.225819, 124.015948],
    [11.246656, 124.008001], [11.247606, 124.006821], [11.248928, 124.0027519],
    [11.249744, 124.001182], [11.256495, 124.002333], [11.266909, 124.006756],
    [11.267705, 124.007381], [11.268172, 124.008482], [11.26656, 124.00854],
  ];

  // Boundary polygon
  const BOUNDARY_COORDS: [number, number][] = [
    [11.30107, 123.49031], // topLeft
    [11.24181, 124.54687], // topRight
    [10.13795, 124.22894], // bottomRight
    [10.10010, 123.19611], // bottomLeft
  ];

  const shouldShowKawit = activeRoute === 'Via Kawit' || activeRoute === 'Both';
  const shouldShowBagay = activeRoute === 'Via Bagay' || activeRoute === 'Both';

  // Custom marker icon for shared locations
  const userIcon = new L.Icon({
    iconUrl: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzAiIGhlaWdodD0iMzAiIHZpZXdCb3g9IjAgMCAzMCAzMCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KICA8Y2lyY2xlIGN4PSIxNSIgY3k9IjE1IiByPSIxNSIgZmlsbD0iI0Y1NjQ3NiIgc3Ryb2tlPSJ3aGl0ZSIgc3Ryb2tlLXdpZHRoPSIzIi8+Cjwvc3ZnPg==',
    iconSize: [30, 30],
    iconAnchor: [15, 15],
  });

  return (
    <View style={styles.container}>
      <MapContainer
        center={[10.7, 123.9]}
        zoom={9}
        style={{ height: '100%', width: '100%' }}
        scrollWheelZoom={true}
        zoomControl={false}
      >
        <MapController zoomLevel={zoomLevel} flyTo={flyTo} />
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {/* Boundary */}
        {showBoundary && (
          <Polygon
            positions={BOUNDARY_COORDS}
            pathOptions={{
              color: '#007AFF',
              weight: 2,
              dashArray: '5, 5',
              fillOpacity: 0,
            }}
          />
        )}

        {/* Kawit Route */}
        {shouldShowKawit && (
          <Polyline
            positions={KAWIT_ROUTE}
            pathOptions={{
              color: '#F56476',
              weight: 4,
              opacity: 0.8,
            }}
          />
        )}

        {/* Bagay Route */}
        {shouldShowBagay && (
          <Polyline
            positions={BAGAY_ROUTE}
            pathOptions={{
              color: '#34A853',
              weight: 4,
              opacity: 0.8,
            }}
          />
        )}

        {/* Shared Location Markers */}
        {sharedLocations && Object.entries(sharedLocations).map(([id, location]) => {
          const userName = location.userName || 'User';
          const role = location.userRole || 'anonymous';

          // Determine marker image based on role and photo
          let markerHtml: string;

          if (location.userPhotoURL) {
            // Has a profile photo — show it with a role-colored border
            const borderColor = role === 'driver' ? '#F56476' : role === 'student' ? '#007AFF' : '#8E8E93';
            const photoSrc = location.userPhotoURL;
            const userInitial = userName.charAt(0).toUpperCase();
            markerHtml = `
              <div style="width:44px;height:44px;border-radius:50%;overflow:hidden;border:3px solid ${borderColor};background:white;box-shadow:0 2px 8px rgba(0,0,0,0.3);">
                <img src="${photoSrc}" style="width:100%;height:100%;object-fit:cover;"
                  onerror="this.parentElement.innerHTML='<div style=\\'width:100%;height:100%;background:${borderColor};display:flex;align-items:center;justify-content:center;color:white;font-weight:bold;font-size:18px;\\'>${userInitial}</div>';" />
              </div>`;
          } else if (role === 'driver') {
            markerHtml = `
              <div style="width:44px;height:44px;border-radius:50%;overflow:hidden;border:3px solid #F56476;background:white;box-shadow:0 2px 8px rgba(0,0,0,0.3);">
                <img src="${iconUris.driver}" style="width:100%;height:100%;object-fit:cover;" />
              </div>`;
          } else if (role === 'student') {
            markerHtml = `
              <div style="width:44px;height:44px;border-radius:50%;overflow:hidden;border:3px solid #007AFF;background:white;box-shadow:0 2px 8px rgba(0,0,0,0.3);">
                <img src="${iconUris.student}" style="width:100%;height:100%;object-fit:cover;" />
              </div>`;
          } else {
            // Guest / anonymous — default system profile
            markerHtml = `
              <div style="width:44px;height:44px;border-radius:50%;overflow:hidden;border:3px solid #8E8E93;background:white;box-shadow:0 2px 8px rgba(0,0,0,0.3);">
                <img src="${iconUris.defaultProfile}" style="width:100%;height:100%;object-fit:cover;" />
              </div>`;
          }

          const customIcon = L.divIcon({
            html: markerHtml,
            className: 'custom-marker',
            iconSize: [44, 44],
            iconAnchor: [22, 22],
            popupAnchor: [0, -22],
          });

          return (
            <Marker
              key={id}
              position={[location.latitude, location.longitude]}
              icon={customIcon}
            >
              <Popup>
                <div style={{ textAlign: 'center', padding: '5px' }}>
                  <strong>{userName}</strong>
                  <div style={{ fontSize: '12px', color: '#8E8E93', marginTop: '2px' }}>
                    {role === 'driver' ? '🚌 Driver' : role === 'student' ? '🎓 Student' : '👤 Guest'}
                  </div>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
});
