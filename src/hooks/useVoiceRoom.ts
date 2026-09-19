import { useCallback, useEffect, useRef, useState } from "react";
import {
    PermissionsAndroid,
    Platform,
} from "react-native";

import {
    ClientRoleType,
    IRtcEngineEventHandler,
} from "react-native-agora";

import { getApp } from "@react-native-firebase/app";
import { getFunctions } from "@react-native-firebase/functions";

import { getAgoraEngine } from "../services/agoraService";
import { useChatMessages } from "./useChatMessages";

type Props = {
    channelName: string;
};

type AgoraTokenResponse = {
    token: string;
    channelName: string;
    expiresIn: number;
};

const app = getApp();

const functions = getFunctions(
    app,
    "asia-south2"
);

export function useVoiceRoom({
    channelName,
}: Props) {

    // Firebase notifications
    const {
        sendCall
    } = useChatMessages(channelName); // channelName = roomId = chatId

    /*
     * --------------------------------------------------
     * Engine
     * --------------------------------------------------
     */

    const engine = useRef(
        getAgoraEngine()
    ).current;

    /*
     * --------------------------------------------------
     * State
     * --------------------------------------------------
     */

    const [joined, setJoined] =
        useState(false);

    const [remoteUid, setRemoteUid] =
        useState<number | null>(null);

    const [speakerOn, setSpeakerOn] =
        useState(false);

    const [muted, setMuted] =
        useState(false);

    const [remoteMuted, setRemoteMuted] =
        useState(false);

    const [localSpeaking, setLocalSpeaking] =
        useState(false);

    const [remoteSpeaking, setRemoteSpeaking] =
        useState(false);

    /*
     * --------------------------------------------------
     * Refs
     * --------------------------------------------------
     */

    const mountedRef = useRef(false);

    const joiningRef = useRef(false);

    const joinedRef = useRef(false);

    const localUidRef =
        useRef<number | null>(null);

    const remoteUidRef =
        useRef<number | null>(null);

    const mutedRef =
        useRef(false);

    const remoteMutedRef =
        useRef(false);

    /*
     * --------------------------------------------------
     * Keep state refs synchronized
     * --------------------------------------------------
     */

    useEffect(() => {
        joinedRef.current = joined;
    }, [joined]);

    useEffect(() => {
        remoteUidRef.current = remoteUid;
    }, [remoteUid]);

    useEffect(() => {
        mutedRef.current = muted;
    }, [muted]);

    useEffect(() => {
        remoteMutedRef.current =
            remoteMuted;
    }, [remoteMuted]);

    /*
     * --------------------------------------------------
     * Mount
     * --------------------------------------------------
     */

    useEffect(() => {
        mountedRef.current = true;

        console.log(
            "Agora voice hook mounted"
        );

        return () => {
            mountedRef.current = false;

            console.log(
                "Agora voice hook unmounted"
            );
        };
    }, []);

    /*
     * --------------------------------------------------
     * Microphone permission
     * --------------------------------------------------
     */

    const requestMicrophonePermission =
        useCallback(async () => {
            if (Platform.OS !== "android") {
                return true;
            }

            const permission =
                PermissionsAndroid.PERMISSIONS.RECORD_AUDIO;

            const granted =
                await PermissionsAndroid.check(
                    permission
                );

            if (granted) {
                return true;
            }

            const result =
                await PermissionsAndroid.request(
                    permission,
                    {
                        title:
                            "Microphone Permission",

                        message:
                            "Meethouse needs microphone access for voice calls.",

                        buttonPositive:
                            "Allow",

                        buttonNegative:
                            "Deny",
                    }
                );

            return (
                result ===
                PermissionsAndroid.RESULTS.GRANTED
            );
        }, []);

    /*
     * --------------------------------------------------
     * Agora event handler
     *
     * Register ONCE.
     * --------------------------------------------------
     */

    useEffect(() => {
        console.log(
            "Registering Agora event handler"
        );

        const handler: IRtcEngineEventHandler = {
            /*
             * ------------------------------------------
             * Join success
             * ------------------------------------------
             */

            onJoinChannelSuccess: (
                connection,
                uid
            ) => {
                console.log(
                    "Agora onJoinChannelSuccess",
                    {
                        channel:
                            connection.channelId,

                        uid,
                    }
                );

                localUidRef.current =
                    uid;

                joiningRef.current =
                    false;

                joinedRef.current =
                    true;

                sendCall();

                setJoined(true);
            },

            /*
             * ------------------------------------------
             * Connection state
             * ------------------------------------------
             */

            onConnectionStateChanged: (
                connection,
                state,
                reason
            ) => {
                console.log(
                    "Agora onConnectionStateChanged",
                    {
                        channel:
                            connection.channelId,

                        state,

                        reason,
                    }
                );
            },

            /*
             * ------------------------------------------
             * Error
             * ------------------------------------------
             */

            onError: (error) => {
                console.error(
                    "Agora onError",
                    error
                );

                joiningRef.current =
                    false;
            },

            /*
             * ------------------------------------------
             * Remote user joined
             * ------------------------------------------
             */

            onUserJoined: (
                connection,
                uid
            ) => {
                console.log(
                    "Agora onUserJoined",
                    {
                        channel:
                            connection.channelId,

                        uid,
                    }
                );

                remoteUidRef.current =
                    uid;

                setRemoteUid(uid);

                remoteMutedRef.current =
                    false;

                setRemoteMuted(false);

                setRemoteSpeaking(false);
            },

            /*
             * ------------------------------------------
             * Remote user left
             * ------------------------------------------
             */

            onUserOffline: (
                connection,
                uid
            ) => {
                console.log(
                    "Agora onUserOffline",
                    {
                        channel:
                            connection.channelId,

                        uid,
                    }
                );

                if (
                    remoteUidRef.current ===
                    uid
                ) {
                    remoteUidRef.current =
                        null;

                    setRemoteUid(null);

                    remoteMutedRef.current =
                        false;

                    setRemoteMuted(false);

                    setRemoteSpeaking(false);
                }
            },

            /*
             * ------------------------------------------
             * Remote microphone mute
             * ------------------------------------------
             */

            onUserMuteAudio: (
                connection,
                uid,
                isMuted
            ) => {
                console.log(
                    "Agora onUserMuteAudio",
                    {
                        uid,
                        isMuted,
                    }
                );

                if (
                    remoteUidRef.current ===
                    uid
                ) {
                    remoteMutedRef.current =
                        isMuted;

                    setRemoteMuted(isMuted);

                    if (isMuted) {
                        setRemoteSpeaking(
                            false
                        );
                    }
                }
            },

            /*
             * ------------------------------------------
             * Audio volume indication
             * ------------------------------------------
             */

            onAudioVolumeIndication: (
                connection,
                speakers
            ) => {
                console.log(
                    "Agora onAudioVolumeIndication",
                    {
                        count:
                            speakers?.length ??
                            0,

                        speakers,
                    }
                );

                const localUid =
                    localUidRef.current;

                const remoteUid =
                    remoteUidRef.current;

                let localIsSpeaking =
                    false;

                let remoteIsSpeaking =
                    false;

                if (
                    speakers &&
                    speakers.length > 0
                ) {
                    for (
                        const speaker of speakers
                    ) {
                        const uid =
                            speaker.uid;

                        const volume =
                            speaker.volume ??
                            0;

                        /*
                         * Volume > 5 means
                         * audio activity.
                         */

                        const speaking =
                            volume > 5;

                        /*
                         * Local speaker.
                         */

                        if (
                            localUid !== null &&
                            uid === localUid
                        ) {
                            localIsSpeaking =
                                speaking;
                        }

                        /*
                         * Remote speaker.
                         */

                        if (
                            remoteUid !== null &&
                            uid === remoteUid
                        ) {
                            remoteIsSpeaking =
                                speaking;
                        }
                    }
                }

                /*
                 * Muted users cannot be shown
                 * as speaking.
                 */

                if (
                    mutedRef.current
                ) {
                    localIsSpeaking =
                        false;
                }

                if (
                    remoteMutedRef.current
                ) {
                    remoteIsSpeaking =
                        false;
                }

                setLocalSpeaking(
                    localIsSpeaking
                );

                setRemoteSpeaking(
                    remoteIsSpeaking
                );
            },

            /*
             * ------------------------------------------
             * Local audio state
             * ------------------------------------------
             */

            onLocalAudioStateChanged: (
                connection,
                state,
                error
            ) => {
                console.log(
                    "Agora onLocalAudioStateChanged",
                    {
                        state,
                        error,
                    }
                );
            },

            /*
             * ------------------------------------------
             * Leave
             * ------------------------------------------
             */

            onLeaveChannel: (
                connection
            ) => {
                console.log(
                    "Agora onLeaveChannel",
                    {
                        channel:
                            connection.channelId,
                    }
                );

                joiningRef.current =
                    false;

                joinedRef.current =
                    false;

                localUidRef.current =
                    null;

                remoteUidRef.current =
                    null;

                remoteMutedRef.current =
                    false;

                setJoined(false);

                setRemoteUid(null);

                setRemoteMuted(false);

                setLocalSpeaking(false);

                setRemoteSpeaking(false);
            },

            /*
             * ------------------------------------------
             * Token
             * ------------------------------------------
             */

            onTokenPrivilegeWillExpire:
                () => {
                    console.warn(
                        "Agora token will expire"
                    );
                },

            onRequestToken: () => {
                console.warn(
                    "Agora token requested"
                );
            },
        };

        engine.registerEventHandler(
            handler
        );

        console.log(
            "Agora event handler registered"
        );

        return () => {
            console.log(
                "Unregistering Agora event handler"
            );

            engine.unregisterEventHandler(
                handler
            );
        };
    }, [engine]);

    /*
     * --------------------------------------------------
     * Join
     * --------------------------------------------------
     */

    const joinRoom = useCallback(
        async () => {
            console.log(
                "joinRoom called",
                {
                    channelName,

                    joined:
                        joinedRef.current,

                    joining:
                        joiningRef.current,
                }
            );

            if (
                joinedRef.current
            ) {
                console.log(
                    "Already joined"
                );

                return;
            }

            if (
                joiningRef.current
            ) {
                console.log(
                    "Join already in progress"
                );

                return;
            }

            if (!channelName) {
                console.error(
                    "Agora channel missing"
                );

                return;
            }

            const microphoneGranted =
                await requestMicrophonePermission();

            if (
                !microphoneGranted
            ) {
                console.warn(
                    "Microphone permission denied"
                );

                return;
            }

            joiningRef.current =
                true;

            try {
                /*
                 * --------------------------------------
                 * Token
                 * --------------------------------------
                 */

                console.log(
                    "Requesting Agora token..."
                );

                const getAgoraToken =
                    functions.httpsCallable(
                        "getAgoraToken"
                    );

                const result =
                    await getAgoraToken({
                        channelName,
                    });

                const data =
                    result.data as AgoraTokenResponse;

                console.log(
                    "Agora token received",
                    {
                        channelName:
                            data?.channelName,

                        expiresIn:
                            data?.expiresIn,

                        tokenLength:
                            data?.token?.length,
                    }
                );

                if (
                    !data?.token
                ) {
                    throw new Error(
                        "Agora token was not returned"
                    );
                }

                if (
                    data.channelName !==
                    channelName
                ) {
                    throw new Error(
                        "Agora token channel mismatch"
                    );
                }

                /*
                 * --------------------------------------
                 * Engine setup
                 * --------------------------------------
                 */

                console.log(
                    "Calling enableAudio"
                );

                const enableAudioResult =
                    engine.enableAudio();

                console.log(
                    "enableAudio result",
                    enableAudioResult
                );

                console.log(
                    "Calling setEnableSpeakerphone"
                );

                const speakerResult =
                    engine.setEnableSpeakerphone(
                        true
                    );

                console.log(
                    "setEnableSpeakerphone result",
                    speakerResult
                );

                setSpeakerOn(false);

                console.log(
                    "Calling enableAudioVolumeIndication"
                );

                const volumeResult =
                    engine.enableAudioVolumeIndication(
                        200,
                        3,
                        true
                    );

                console.log(
                    "enableAudioVolumeIndication result",
                    volumeResult
                );

                console.log(
                    "Calling setClientRole"
                );

                const roleResult =
                    engine.setClientRole(
                        ClientRoleType.ClientRoleBroadcaster
                    );

                console.log(
                    "setClientRole result",
                    roleResult
                );

                /*
                 * --------------------------------------
                 * Join
                 * --------------------------------------
                 */

                console.log(
                    "BEFORE joinChannel",
                    {
                        channelName,
                        uid: 0,
                    }
                );

                const resultCode =
                    await engine.joinChannel(
                        data.token,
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

                console.log(
                    "AFTER joinChannel",
                    {
                        resultCode,
                    }
                );

                if (
                    resultCode !== 0
                ) {
                    throw new Error(
                        `Agora joinChannel returned ${resultCode}`
                    );
                }

                console.log(
                    "Waiting for Agora join callback"
                );
            } catch (error) {
                console.error(
                    "Agora join failed",
                    error
                );

                joiningRef.current =
                    false;

                joinedRef.current =
                    false;

                setJoined(false);
            }
        },
        [
            engine,
            channelName,
            requestMicrophonePermission,
        ]
    );

    /*
     * --------------------------------------------------
     * Leave
     * --------------------------------------------------
     */

    const leaveRoom = useCallback(
        async () => {
            if (
                !joinedRef.current &&
                !joiningRef.current
            ) {
                return;
            }

            console.log(
                "Leaving Agora channel"
            );

            joiningRef.current =
                false;

            try {
                const result =
                    await engine.leaveChannel();

                console.log(
                    "Agora leaveChannel result",
                    result
                );

                joinedRef.current =
                    false;

                localUidRef.current =
                    null;

                remoteUidRef.current =
                    null;

                remoteMutedRef.current =
                    false;

                mutedRef.current =
                    false;

                setJoined(false);

                setRemoteUid(null);

                setRemoteMuted(false);

                setLocalSpeaking(false);

                setRemoteSpeaking(false);

                setMuted(false);

                setSpeakerOn(false);
            } catch (error) {
                console.error(
                    "Agora leave failed",
                    error
                );
            }
        },
        [engine]
    );

    /*
     * --------------------------------------------------
     * Mute
     * --------------------------------------------------
     */

    const toggleMute =
        useCallback(async () => {
            if (
                !joinedRef.current
            ) {
                return;
            }

            const nextMuted =
                !mutedRef.current;

            try {
                const result =
                    await engine.muteLocalAudioStream(
                        nextMuted
                    );

                console.log(
                    "Agora mute result",
                    {
                        result,
                        muted:
                            nextMuted,
                    }
                );

                mutedRef.current =
                    nextMuted;

                setMuted(nextMuted);

                if (
                    nextMuted
                ) {
                    setLocalSpeaking(
                        false
                    );
                }
            } catch (error) {
                console.error(
                    "Agora mute failed",
                    error
                );
            }
        }, [engine]);

    /*
     * --------------------------------------------------
     * Speaker
     * --------------------------------------------------
     */

    const toggleSpeaker =
        useCallback(async () => {
            if (
                !joinedRef.current
            ) {
                return;
            }

            const nextSpeakerOn =
                !speakerOn;

            try {
                const result =
                    engine.setEnableSpeakerphone(
                        nextSpeakerOn
                    );

                console.log(
                    "Agora speaker result",
                    {
                        result,

                        speakerOn:
                            nextSpeakerOn,
                    }
                );

                setSpeakerOn(
                    nextSpeakerOn
                );
            } catch (error) {
                console.error(
                    "Agora speaker failed",
                    error
                );
            }
        }, [
            engine,
            speakerOn,
        ]);

    /*
     * --------------------------------------------------
     * Return
     * --------------------------------------------------
     */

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