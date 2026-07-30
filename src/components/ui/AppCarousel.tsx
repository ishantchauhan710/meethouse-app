import { useTheme } from "@/src/providers/ThemeProvider";
import React, {
  ReactElement,
  useMemo,
  useRef,
  useState,
} from "react";
import { Dimensions, View } from "react-native";
import { useSharedValue } from "react-native-reanimated";
import {
  Carousel,
  CarouselRef,
  Pagination,
} from "react-native-reanimated-carousel";

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } =
  Dimensions.get("window");

type AppCarouselProps<T> = {
  data: T[];
  renderItem: (item: T, index: number) => ReactElement;

  width?: number;
  height?: number;

  loop?: boolean;
  defaultIndex?: number;

  showDots?: boolean;

  onIndexChange?: (index: number) => void;
};

export function AppCarousel<T>({
  data,
  renderItem,

  width = SCREEN_WIDTH,
  height = SCREEN_HEIGHT,

  loop = false,
  defaultIndex = 0,

  showDots = true,

  onIndexChange,
}: AppCarouselProps<T>) {
  const pages = useMemo(() => data, [data]);

  const [index, setIndex] = useState(defaultIndex);

  const progress = useSharedValue(defaultIndex);

  const ref = useRef<CarouselRef>(null);

  const theme = useTheme()

  return (
    <View>
      <Carousel
        ref={ref}
        style={{ width, height }}
        data={pages}
        progress={progress}
        loop={loop}
        defaultIndex={defaultIndex}
        onSnapToItem={(i) => {
          setIndex(i);
          onIndexChange?.(i);
        }}
        renderItem={({ item, index }) => renderItem(item, index)}
      />

      {showDots && pages.length > 1 && (
        <Pagination
          count={pages.length}
          progress={progress}
          containerStyle={{
            position: "absolute",
            bottom: 24,
            left: 0,
            right: 0,
            justifyContent: "center",
            gap: 8,
          }}
          dotStyle={{
            width: 8,
            height: 8,
            borderRadius: 999,
            backgroundColor: "#D1D5DB",
          }}
          activeDotStyle={{
            backgroundColor: theme.primary,
          }}
          onPress={(i) => {
            ref.current?.scrollTo({
              index: i,
              animated: true,
            });
          }}
        />
      )}
    </View>
  );
}