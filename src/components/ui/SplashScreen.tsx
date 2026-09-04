import { useVideoPlayer, VideoView } from "expo-video";
import { useEffect } from "react";
import { View } from "react-native";

type SplashScreenProps = {
    onFinish: () => void;
};

export default function SplashScreen({
    onFinish,
}: SplashScreenProps) {
    const player = useVideoPlayer(
        require("@/assets/videos/intro.mp4"),
        (player) => {
            player.loop = false;
            player.play();
        }
    );

    useEffect(() => {
        const subscription = player.addListener(
            "playToEnd",
            () => {
                onFinish();
            }
        );

        return () => {
            subscription.remove();
        };
    }, [player, onFinish]);

    return (
        <View className="flex-1 bg-gray-300">
            <VideoView
                player={player}
                style={{ flex: 1 }}
                contentFit="contain"
                nativeControls={false}
                fullscreenOptions={{
                    enable: false,
                }}
            />
        </View>
    );
}