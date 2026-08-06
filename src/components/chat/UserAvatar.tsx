import { Image, View } from "react-native";

type Props = {
    image: string | undefined;
    online?: boolean;
    size?: number;
};

export default function UserAvatar({
    image,
    online = false,
    size = 58,
}: Props) {
    return (
        <View>
            <Image
                source={{ uri: image }}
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