import {
    ChannelProfileType,
    createAgoraRtcEngine,
    IRtcEngine,
} from "react-native-agora";

import { getFunctions, httpsCallable } from "@react-native-firebase/functions";

let engine: IRtcEngine | null = null;

export function getAgoraEngine() {
    if (engine) {
        return engine;
    }

    engine = createAgoraRtcEngine();

    engine.initialize({
        appId: process.env.EXPO_PUBLIC_AGORA_APP_ID!,
        channelProfile:
            ChannelProfileType.ChannelProfileCommunication,
    });

    engine.enableAudio();

    return engine;
}

export function getExistingAgoraEngine() {
    return engine;
}

type GetAgoraTokenResponse = {
    token: string;
    channelName: string;
    expiresIn: number;
};

export async function getAgoraToken(
    channelName: string
): Promise<GetAgoraTokenResponse> {
    if (!channelName?.trim()) {
        throw new Error("Channel name is required");
    }

    const functions = getFunctions();

    const callable = httpsCallable<
        { channelName: string },
        GetAgoraTokenResponse
    >(functions, "getAgoraToken");

    const result = await callable({
        channelName,
    });

    return result.data;
}