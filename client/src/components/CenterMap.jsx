import { Link } from "react-router-dom";
import { MapContainer, TileLayer, CircleMarker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { useT } from "../i18n/context.js";

const KATHMANDU = [27.7172, 85.324];

// Loaded lazily (see MentalHealthDirectory) so Leaflet isn't in the main bundle.
export default function CenterMap({ centers }) {
  const t = useT();
  const located = centers.filter((c) => c.coordinates?.lat != null && c.coordinates?.lng != null);

  if (located.length === 0) {
    return <p className="alert">{t("directory.noMapLocations")}</p>;
  }

  return (
    <MapContainer center={KATHMANDU} zoom={12} scrollWheelZoom={false} className="center-map">
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {located.map((center) => (
        <CircleMarker
          key={center._id}
          center={[center.coordinates.lat, center.coordinates.lng]}
          radius={10}
          pathOptions={{ color: "#2f7d5a", fillColor: "#2f7d5a", fillOpacity: 0.7 }}
        >
          <Popup>
            <Link to={`/directory/${center._id}`}>{center.name}</Link>
            {center.location && <div>{center.location}</div>}
          </Popup>
        </CircleMarker>
      ))}
    </MapContainer>
  );
}
