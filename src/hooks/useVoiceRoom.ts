import { useEffect, useRef, useState } from "react";
import {
    ClientRoleType,
    IRtcEngineEventHandler,
    RtcConnection,
} from "react-native-agora";
import { getAgoraEngine } from "../services/agoraService";

type Props = {
    channelName: string;
    token: string;
};

export function useVoiceRoom({
    channelName,
    token,
}: Props) {
    const engine = useRef(getAgoraEngine()).current;

    const [joined, setJoined] = useState(false);
    const [remoteUid, setRemoteUid] =
        useState<number | null>(null);
    const [muted, setMuted] = useState(false);

    useEffect(() => {
        const handler: IRtcEngineEventHandler = {
            onJoinChannelSuccess: (
                connection: RtcConnection,
                uid: number
            ) => {
                console.log(
                    "Agora joined:",
                    connection.channelId,
                    uid
                );

                setJoined(true);
            },

            onUserJoined: (
                connection: RtcConnection,
                uid: number
            ) => {
                console.log("Remote user joined:", uid);

                setRemoteUid(uid);
            },

            onUserOffline: (
                connection: RtcConnection,
                uid: number
            ) => {
                console.log("Remote user left:", uid);

                setRemoteUid((current) =>
                    current === uid ? null : current
                );
            },

            onLeaveChannel: () => {
                console.log("Left Agora");

                setJoined(false);
                setRemoteUid(null);
            },

            onError: (err) => {
                console.error("Agora error:", err);
            },
        };

        engine.registerEventHandler(handler);

        return () => {
            engine.unregisterEventHandler(handler);
        };
    }, [engine]);

    async function joinRoom() {
        try {
            engine.enableAudio();

            engine.setClientRole(
                ClientRoleType.ClientRoleBroadcaster
            );

            await engine.joinChannel(
                token,
                channelName,
                0,
                {
                    clientRoleType:
                        ClientRoleType.ClientRoleBroadcaster,
                    publishMicrophoneTrack: true,
                    autoSubscribeAudio: true,
                }
            );
        } catch (error) {
            console.error("Failed to join Agora:", error);
        }
    }

    async function leaveRoom() {
        try {
            await engine.leaveChannel();
        } catch (error) {
            console.error("Failed to leave Agora:", error);
        }
    }

    async function toggleMute() {
        const nextMuted = !muted;

        await engine.muteLocalAudioStream(nextMuted);

        setMuted(nextMuted);
    }

    return {
        joined,
        remoteUid,
        muted,
        joinRoom,
        leaveRoom,
        toggleMute,
    };
}