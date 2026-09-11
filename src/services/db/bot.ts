import { LocationData } from "@/src/types/app";
import {
    getFunctions,
    httpsCallable,
} from "@react-native-firebase/functions";

const functions = getFunctions();

// functions.useEmulator("10.0.2.2", 5001);

type MaybeSeedBotsRequest = {
    latitude: number;
    longitude: number;
};

type MaybeSeedBotsResponse = {
    seeded: boolean;
    botCount: number;
    areaId?: string;
};

export async function maybeSeedBotsForArea(
    location: LocationData
): Promise<MaybeSeedBotsResponse> {
    console.log(
        "[Bot] maybeSeedBotsForArea",
        location
    );

    const callable = httpsCallable<
        MaybeSeedBotsRequest,
        MaybeSeedBotsResponse
    >(
        functions,
        "maybeSeedBotsForArea"
    );

    const result = await callable({
        latitude: location.latitude,
        longitude: location.longitude,
    });

    console.log(
        "[Bot] maybeSeedBotsForArea response:",
        result.data
    );

    return result.data;
}