import { useRef } from "react";
import { FlatList } from "react-native";

export function useAutoScroll<T>() {
    const listRef = useRef<FlatList<T>>(null);

    const didInitialScroll = useRef(false);
    const isNearBottom = useRef(true);

    const onScroll = ({ nativeEvent }: any) => {
        const {
            contentOffset,
            contentSize,
            layoutMeasurement,
        } = nativeEvent;

        isNearBottom.current =
            contentSize.height -
                layoutMeasurement.height -
                contentOffset.y <
            100;
    };

    const onContentSizeChange = () => {
        if (
            !didInitialScroll.current ||
            isNearBottom.current
        ) {
            requestAnimationFrame(() => {
                listRef.current?.scrollToEnd({
                    animated: false, //didInitialScroll.current,
                });

                didInitialScroll.current = true;
            });
        }
    };

    return {
        listRef,
        onScroll,
        onContentSizeChange,
    };
}