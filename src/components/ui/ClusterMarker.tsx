import { useTheme } from "@/src/providers/ThemeProvider";
import { memo, useEffect, useState } from "react";
import { Text as RNText, View } from "react-native";
import { Marker } from "react-native-maps";

interface Props {
  latitude: number;
  longitude: number;
  count: number;
  onPress: () => void;
}

// Size tiers feel more deliberate than a continuous scale
const getCoreSize = (count: number) => {
  if (count < 10) return 40;
  if (count < 50) return 46;
  if (count < 200) return 52;
  return 58;
};

const formatCount = (n: number) => {
  if (n < 1000) return String(n);
  return `${(n / 1000).toFixed(n >= 10000 ? 0 : 1).replace(".0", "")}k`;
};

function ClusterMarker({ latitude, longitude, count, onPress }: Props) {
  const theme = useTheme();
  const [track, setTrack] = useState(true);

  // Let the marker render fully, then freeze the bitmap
  useEffect(() => {
    setTrack(true);
    const t = setTimeout(() => setTrack(false), 500);
    return () => clearTimeout(t);
  }, [count]);

  const core = getCoreSize(count);
  const ring = core + 8;     // white ring
  const halo = core + 26;    // soft outer glow
  const label = formatCount(count);
  const fontSize = label.length <= 2 ? 16 : label.length === 3 ? 14 : 12;
  const color = theme.primary; // swap for any brand color

  return (
    <Marker
      coordinate={{ latitude, longitude }}
      anchor={{ x: 0.5, y: 0.5 }}
      onPress={onPress}
      tracksViewChanges={track}
    >
      <View
        style={{
          width: halo,
          height: halo,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {/* Outer halo */}
        <View
          style={{
            position: "absolute",
            width: halo,
            height: halo,
            borderRadius: halo / 2,
            backgroundColor: color,
            opacity: 0.18,
          }}
        />

        {/* Soft drop shadow (a darker offset circle, since real shadows get clipped) */}
        <View
          style={{
            position: "absolute",
            top: (halo - ring) / 2 + 3,
            width: ring,
            height: ring,
            borderRadius: ring / 2,
            backgroundColor: "#000",
            opacity: 0.28,
          }}
        />

        {/* White ring */}
        <View
          style={{
            width: ring,
            height: ring,
            borderRadius: ring / 2,
            backgroundColor: "#fff",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {/* Filled core */}
          <View
            style={{
              width: core,
              height: core,
              borderRadius: core / 2,
              backgroundColor: color,
              alignItems: "center",
              justifyContent: "center",
              overflow: "hidden",
            }}
          >
            {/* Gloss highlight */}
            <View
              style={{
                position: "absolute",
                top: -core * 0.25,
                width: core * 1.1,
                height: core * 0.7,
                borderRadius: core,
                backgroundColor: "#fff",
                opacity: 0.16,
              }}
            />

            <RNText
              style={{
                color: "#fff",
                fontSize,
                fontWeight: "800",
                letterSpacing: -0.3,
                textAlign: "center",
                includeFontPadding: false,
              }}
            >
              +{label}
            </RNText>
          </View>
        </View>
      </View>
    </Marker>
  );
}

export default memo(
  ClusterMarker,
  (a, b) => a.latitude === b.latitude && a.longitude === b.longitude && a.count === b.count
);