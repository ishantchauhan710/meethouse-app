import { StyleSheet, View } from "react-native";
import MapView, { PROVIDER_GOOGLE } from "react-native-maps";
import LocationPermissionSheet from "../components/sheets/LocationPermissionSheet";


export default function HomeScreen() {

    return (
        <View className="flex-1">
            <MapView
                provider={PROVIDER_GOOGLE}
                style={StyleSheet.absoluteFillObject}
                initialRegion={{
                    latitude: 28.6139,
                    longitude: 77.2090,
                    latitudeDelta: 0.01,
                    longitudeDelta: 0.01,
                }}
                showsCompass={false}
                showsScale={false}
                showsTraffic={false}
                showsBuildings
                showsUserLocation={false}
                showsMyLocationButton={false}
                toolbarEnabled={false}
            />

            <LocationPermissionSheet
                alwaysOpen
                onAllow={() => { }}
            />
        </View>
    );
}