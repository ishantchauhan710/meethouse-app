import { useTheme } from "@/src/providers/ThemeProvider";
import React from "react";
import {
  ActivityIndicator,
  ScrollView,
  View,
} from "react-native";

import { AppIcon } from "@/src/types/app";
import AppBar from "./AppBar";
import Fab from "./Fab";

interface AppScreenProps {
  children: React.ReactNode;

  title?: string;
  subtitle?: string;

  scrollable?: boolean;
  loading?: boolean;

  showHeader?: boolean;

  noPadding?: boolean;

  headerRightIcon?: AppIcon;
  onHeaderRightPress?: () => void;

  searchable?: boolean;
  searchValue?: string;
  onSearchChange?: (value: string) => void;

  fab?: {
    icon?: AppIcon;
    label?: string;
    onPress: () => void;
  };

  contentClassName?: string;
}

export default function AppScreen({
  children,

  title = "",
  subtitle,

  scrollable = true,
  loading = false,

  showHeader = false,

  noPadding = false,

  headerRightIcon,
  onHeaderRightPress,

  searchable = false,
  searchValue = "",
  onSearchChange,

  fab,

  contentClassName = "",
}: AppScreenProps) {
  const theme = useTheme();

  const Content = scrollable ? ScrollView : View;

  return (
    <View className="flex-1 bg-background">
      {showHeader ? (
        <View className="py-2">
          <AppBar
            title={title}
            subtitle={subtitle}
            searchable={searchable}
            searchValue={searchValue}
            onSearchChange={onSearchChange}
            actionIcon={headerRightIcon}
            onActionClick={onHeaderRightPress}
          />
        </View>
      ) : (
        <View className="h-10" />
      )}

      <Content
        className={`flex-1 ${contentClassName}`}
        style={
          scrollable
            ? undefined
            : {
              paddingHorizontal: noPadding ? 0 : 24,
              paddingTop: noPadding ? 0 : 20,
              paddingBottom: noPadding ? 0 : 120,
            }
        }
        {...(scrollable && {
          showsVerticalScrollIndicator: false,
          contentContainerStyle: {
            paddingHorizontal: noPadding ? 0 : 24,
            paddingTop: noPadding ? 0 : 4,
            paddingBottom: noPadding ? 0 : 120,
            flexGrow: 1,
          },
        })}
      >
        {loading ? (
          <View className="flex-1 items-center justify-center py-24">
            <ActivityIndicator
              size="large"
              color={theme.primary}
            />
          </View>
        ) : (
          children
        )}
      </Content>

      {!!fab && !loading && (
        <Fab
          icon={fab.icon ?? "add"}
          label={fab.label}
          onPress={fab.onPress}
        />
      )}
    </View>
  );
}