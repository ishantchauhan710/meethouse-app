import {
    ChannelProfileType,
    createAgoraRtcEngine,
    IRtcEngine,
} from "react-native-agora";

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