import { Image, View } from "react-native";

import { usePresenceStore } from "@/src/store/presence";

type Props = {
    userId?: string;
    image?: string;
    size?: number;
};

export default function UserAvatar({
    userId,
    image,
    size = 58,
}: Props) {
    const online = usePresenceStore(
        (state) => (userId ? state.users[userId]?.online : false) ?? false
    );

    return (
        <View>
            <Image
                source={image ? { uri: image } : undefined}
                style={{
                    width: size,
                    height: size,
                    borderRadius: size / 2,
                }}
            />

            {online && (
                <View className="absolute bottom-0 right-0 h-4 w-4 rounded-full border-2 border-background bg-green-500" />
            )}
        </View>
    );
}