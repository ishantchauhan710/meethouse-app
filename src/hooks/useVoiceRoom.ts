import { useCallback, useEffect, useRef, useState } from "react";
import {
    PermissionsAndroid,
    Platform,
} from "react-native";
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

    const [speakerOn, setSpeakerOn] =
        useState(true);

    const [muted, setMuted] =
        useState(false);

    const [remoteMuted, setRemoteMuted] =
        useState(false);

    const [localSpeaking, setLocalSpeaking] =
        useState(false);

    const [remoteSpeaking, setRemoteSpeaking] =
        useState(false);

    const joiningRef = useRef(false);

    // --------------------------------------------------
    // Microphone permission
    // --------------------------------------------------

    const requestMicrophonePermission =
        useCallback(async () => {
            if (Platform.OS !== "android") {
                return true;
            }

            const permission =
                PermissionsAndroid.PERMISSIONS.RECORD_AUDIO;

            const alreadyGranted =
                await PermissionsAndroid.check(
                    permission
                );

            if (alreadyGranted) {
                return true;
            }

            const result =
                await PermissionsAndroid.request(
                    permission,
                    {
                        title: "Microphone Permission",
                        message:
                            "Meethouse needs microphone access for voice rooms.",
                        buttonPositive: "Allow",
                        buttonNegative: "Deny",
                    }
                );

            return (
                result ===
                PermissionsAndroid.RESULTS.GRANTED
            );
        }, []);

    // --------------------------------------------------
    // Agora events
    // --------------------------------------------------

    useEffect(() => {
        const handler: IRtcEngineEventHandler = {
            // ------------------------------------------
            // Local user joined
            // ------------------------------------------

            onJoinChannelSuccess: (
                connection: RtcConnection,
                uid: number
            ) => {
                console.log(
                    "Agora joined:",
                    connection.channelId,
                    uid
                );

                joiningRef.current = false;

                setJoined(true);
            },

            // ------------------------------------------
            // Remote user joined
            // ------------------------------------------

            onUserJoined: (
                connection: RtcConnection,
                uid: number
            ) => {
                console.log(
                    "Remote user joined:",
                    uid
                );

                setRemoteUid(uid);

                // Assume microphone is initially ON.
                setRemoteMuted(false);
            },

            // ------------------------------------------
            // Remote user mute status
            // ------------------------------------------

            onUserMuteAudio: (
                connection,
                uid,
                muted
            ) => {
                console.log(
                    "Remote user microphone:",
                    uid,
                    muted ? "MUTED" : "UNMUTED"
                );

                if (uid === remoteUid) {
                    setRemoteMuted(muted);

                    // If they muted, they obviously
                    // shouldn't show as speaking.
                    if (muted) {
                        setRemoteSpeaking(false);
                    }
                }
            },

            // ------------------------------------------
            // Remote user left
            // ------------------------------------------

            onUserOffline: (
                connection: RtcConnection,
                uid: number
            ) => {
                console.log(
                    "Remote user left:",
                    uid
                );

                setRemoteUid((current) =>
                    current === uid
                        ? null
                        : current
                );

                setRemoteMuted(false);
                setRemoteSpeaking(false);
            },

            // ------------------------------------------
            // Speaking detection
            // ------------------------------------------

            onAudioVolumeIndication: (
                connection,
                speakers,
                speakerNumber,
                totalVolume
            ) => {
                let localIsSpeaking = false;
                let remoteIsSpeaking = false;

                for (const speaker of speakers) {
                    const volume =
                        speaker.volume ?? 0;

                    // Agora uses uid 0 for local user
                    if (speaker.uid === 0) {
                        localIsSpeaking =
                            volume > 30;
                    }

                    // Remote user
                    else if (
                        remoteUid !== null &&
                        speaker.uid === remoteUid
                    ) {
                        remoteIsSpeaking =
                            volume > 30;
                    }
                }

                // Don't show local speaking while muted
                if (muted) {
                    localIsSpeaking = false;
                }

                // Don't show remote speaking while muted
                if (remoteMuted) {
                    remoteIsSpeaking = false;
                }

                setLocalSpeaking(
                    localIsSpeaking
                );

                setRemoteSpeaking(
                    remoteIsSpeaking
                );
            },

            // ------------------------------------------
            // Local user left channel
            // ------------------------------------------

            onLeaveChannel: () => {
                joiningRef.current = false;

                setJoined(false);

                setRemoteUid(null);

                setRemoteMuted(false);

                setLocalSpeaking(false);

                setRemoteSpeaking(false);

                setMuted(false);

                setSpeakerOn(true);
            },

            // ------------------------------------------
            // Agora error
            // ------------------------------------------

            onError: (error) => {
                console.error(
                    "Agora error:",
                    error
                );

                joiningRef.current = false;
            },

            // ------------------------------------------
            // Token
            // ------------------------------------------

            onTokenPrivilegeWillExpire: () => {
                console.warn(
                    "Agora token will expire soon"
                );
            },

            onRequestToken: () => {
                console.warn(
                    "Agora requested a new token"
                );
            },
        };

        engine.registerEventHandler(
            handler
        );

        return () => {
            engine.unregisterEventHandler(
                handler
            );
        };
    }, [
        engine,
        remoteUid,
        muted,
        remoteMuted,
    ]);

    // --------------------------------------------------
    // Join
    // --------------------------------------------------

    const joinRoom = useCallback(
        async () => {
            if (
                joined ||
                joiningRef.current
            ) {
                return;
            }

            if (
                !token ||
                !channelName
            ) {
                console.error(
                    "Agora token/channel missing"
                );

                return;
            }

            const microphoneGranted =
                await requestMicrophonePermission();

            if (!microphoneGranted) {
                console.warn(
                    "Microphone permission denied"
                );

                return;
            }

            joiningRef.current = true;

            try {
                // Enable audio
                engine.enableAudio();

                // Start with speaker enabled
                engine.setEnableSpeakerphone(
                    true
                );

                setSpeakerOn(true);

                // ----------------------------------
                // Speaking detection
                // ----------------------------------

                engine.enableAudioVolumeIndication(
                    200,
                    3,
                    true
                );

                // ----------------------------------
                // Client role
                // ----------------------------------

                engine.setClientRole(
                    ClientRoleType.ClientRoleBroadcaster
                );

                // ----------------------------------
                // Join channel
                // ----------------------------------

                await engine.joinChannel(
                    token,
                    channelName,
                    0,
                    {
                        clientRoleType:
                            ClientRoleType.ClientRoleBroadcaster,

                        publishMicrophoneTrack:
                            true,

                        autoSubscribeAudio:
                            true,

                        publishCameraTrack:
                            false,

                        autoSubscribeVideo:
                            false,
                    }
                );
            } catch (error) {
                joiningRef.current = false;

                console.error(
                    "Failed to join Agora:",
                    error
                );
            }
        },
        [
            engine,
            joined,
            token,
            channelName,
            requestMicrophonePermission,
        ]
    );

    // --------------------------------------------------
    // Leave
    // --------------------------------------------------

    const leaveRoom = useCallback(
        async () => {
            if (
                !joined &&
                !joiningRef.current
            ) {
                return;
            }

            joiningRef.current = false;

            try {
                await engine.leaveChannel();

                setJoined(false);

                setRemoteUid(null);

                setRemoteMuted(false);

                setLocalSpeaking(false);

                setRemoteSpeaking(false);

                setMuted(false);

                setSpeakerOn(true);
            } catch (error) {
                console.error(
                    "Failed to leave Agora:",
                    error
                );
            }
        },
        [engine, joined]
    );

    // --------------------------------------------------
    // Mute / Unmute microphone
    // --------------------------------------------------

    const toggleMute = useCallback(
        async () => {
            if (!joined) {
                return;
            }

            const nextMuted =
                !muted;

            try {
                await engine.muteLocalAudioStream(
                    nextMuted
                );

                setMuted(nextMuted);

                if (nextMuted) {
                    setLocalSpeaking(false);
                }
            } catch (error) {
                console.error(
                    "Failed to toggle microphone:",
                    error
                );
            }
        },
        [
            engine,
            joined,
            muted,
        ]
    );

    // --------------------------------------------------
    // Speaker / Earpiece
    // --------------------------------------------------

    const toggleSpeaker =
        useCallback(
            async () => {
                if (!joined) {
                    return;
                }

                const nextSpeakerOn =
                    !speakerOn;

                try {
                    // IMPORTANT:
                    // Don't immediately call this
                    // with true again.
                    engine.setEnableSpeakerphone(
                        nextSpeakerOn
                    );

                    setSpeakerOn(
                        nextSpeakerOn
                    );
                } catch (error) {
                    console.error(
                        "Failed to toggle speaker:",
                        error
                    );
                }
            },
            [
                engine,
                joined,
                speakerOn,
            ]
        );

    // --------------------------------------------------
    // Return
    // --------------------------------------------------

    return {
        joined,

        remoteUid,

        muted,

        remoteMuted,

        localSpeaking,

        remoteSpeaking,

        speakerOn,

        joinRoom,

        leaveRoom,

        toggleMute,

        toggleSpeaker,
    };
}