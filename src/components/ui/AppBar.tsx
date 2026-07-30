import { AppIcon } from "@/src/constants/types";
import { useRouter } from "expo-router";
import { useState } from "react";
import { View } from "react-native";
import IconButton from "./IconButton";
import Text from "./Text";
import TextField from "./TextField";

interface AppBarProps {
  title: string;
  subtitle?: string;

  actionIcon?: AppIcon;
  onActionClick?: () => void;

  searchable?: boolean;
  searchValue?: string;
  onSearchChange?: (value: string) => void;
}

export default function AppBar({
  title,
  subtitle,

  actionIcon,
  onActionClick,

  searchable = false,
  searchValue = "",
  onSearchChange,
}: AppBarProps) {
  const router = useRouter();

  const [searching, setSearching] = useState(false);

  if (searching) {
    return (
      <View className="flex-row items-center gap-3">
        <IconButton
          icon="chevron-back"
          onPress={() => {
            setSearching(false);
            onSearchChange?.("");
          }}
        />

        <View className="flex-1">
          <TextField
            value={searchValue}
            onChangeText={(val) => {onSearchChange?.(val);}}
            placeholder="Search"
          />
        </View>
      </View>
    );
  }

  return (
    <>
      <View className="flex-row items-center justify-between">
        <IconButton
          icon="chevron-back"
          onPress={() => router.back()}
        />

        <View className="flex-row items-center gap-1">
          {searchable && (
            <IconButton
              icon="search"
              onPress={() => setSearching(true)}
            />
          )}

          {onActionClick && actionIcon && (
            <IconButton
              icon={actionIcon}
              onPress={onActionClick}
            />
          )}
        </View>
      </View>

      {!!title && (
        <View className="mt-5">
          <Text className="text-4xl font-bold text-foreground">
            {title}
          </Text>

          {!!subtitle && (
            <Text className="mt-1 text-base text-muted-foreground">
              {subtitle}
            </Text>
          )}
        </View>
      )}
    </>
  );
}