import { Ionicons } from "@expo/vector-icons";
import { Text, View } from "react-native";

interface WelcomeCarouselCardProps {
    title: string;
    subtitle: string;
}

export default function WelcomeCarouselCard({ title, subtitle }: WelcomeCarouselCardProps) {
    return (<View className="flex-1 px-8">
        <View className="flex-1 items-center justify-center">
            <View className="mb-8 flex-row">
                <View className="-mr-2 h-14 w-14 items-center justify-center rounded-full bg-pink">
                    <Ionicons
                        name="chatbubble"
                        size={28}
                        color="white"
                    />
                </View>

                <View className="-ml-2 h-14 w-14 items-center justify-center rounded-full bg-purple">
                    <Ionicons
                        name="chatbubble"
                        size={28}
                        color="white"
                    />
                </View>
            </View>

            <Text className="text-center text-4xl font-bold text-foreground">
                {title}
            </Text>

            <Text className="mt-5 text-center text-base leading-7 text-muted-foreground px-4">
                {subtitle}
            </Text>
        </View>
    </View>)
}