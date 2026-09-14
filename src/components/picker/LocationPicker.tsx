import { Ionicons } from "@expo/vector-icons";
import {
  City,
  Country,
} from "country-state-city";
import {
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  ActivityIndicator,
  TextInput,
  View,
} from "react-native";

import Pressable from "../ui/Pressable";
import { HStack, VStack } from "../ui/Stack";
import Text from "../ui/Text";

export type DiscoveryLocation = {
  city: string;
  country: string;
  countryCode: string;
  stateCode?: string;
  latitude?: string;
  longitude?: string;
};

type Props = {
  value: DiscoveryLocation;
  onChange: (location: DiscoveryLocation) => void;

  /**
   * Maximum number of search results.
   * Recommended: 10–20.
   */
  maxResults?: number;

  /**
   * Debounce delay in milliseconds.
   */
  debounceMs?: number;

  placeholder?: string;
};

export default function LocationPicker({
  value,
  onChange,
  maxResults = 20,
  debounceMs = 300,
  placeholder = "Search city or country",
}: Props) {
  const [open, setOpen] = useState(false);

  const [search, setSearch] = useState("");

  // Actual query used for searching.
  const [debouncedSearch, setDebouncedSearch] =
    useState("");

  const [loading, setLoading] = useState(false);

  /*
   * Debounce search input.
   *
   * User types:
   *
   * d
   * de
   * del
   * delh
   * delhi
   *
   * We don't search five times.
   *
   * We wait until the user stops typing.
   */
  useEffect(() => {
    if (!search.trim()) {
      setDebouncedSearch("");
      setLoading(false);
      return;
    }

    setLoading(true);

    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
      setLoading(false);
    }, debounceMs);

    return () => {
      clearTimeout(timer);
    };
  }, [search, debounceMs]);

  /*
   * Load cities once.
   *
   * country-state-city provides the complete
   * city dataset.
   */
  const cities = useMemo(() => {
    return City.getAllCities();
  }, []);

  /*
   * Search only after debounce.
   *
   * Limited to maxResults so the UI never
   * renders hundreds/thousands of rows.
   */
  const results = useMemo(() => {
    const query = debouncedSearch
      .toLowerCase()
      .trim();

    if (!query) {
      return [];
    }

    const matches = [];

    for (const city of cities) {
      const cityName =
        city.name.toLowerCase();

      const countryCode =
        city.countryCode.toLowerCase();

      const stateCode =
        city.stateCode?.toLowerCase() ?? "";

      /*
       * Search by city name, country code,
       * or state code.
       */
      if (
        cityName.includes(query) ||
        countryCode.includes(query) ||
        stateCode.includes(query)
      ) {
        matches.push(city);

        /*
         * Stop immediately once we have
         * enough results.
         */
        if (matches.length >= maxResults) {
          break;
        }
      }
    }

    return matches;
  }, [
    cities,
    debouncedSearch,
    maxResults,
  ]);

  const selectLocation = (
    city: (typeof cities)[number],
  ) => {
    const country = Country.getCountryByCode(
      city.countryCode,
    );

    onChange({
      city: city.name,
      country:
        country?.name ?? city.countryCode,
      countryCode: city.countryCode,
      stateCode:
        city.stateCode || undefined,
      latitude:
        city.latitude || undefined,
      longitude:
        city.longitude || undefined,
    });

    setSearch("");
    setDebouncedSearch("");
    setOpen(false);
  };

  const isSelected = (
    city: (typeof cities)[number],
  ) => {
    return (
      value.city === city.name &&
      value.countryCode ===
        city.countryCode &&
      value.stateCode ===
        (city.stateCode || undefined)
    );
  };

  return (
    <VStack gap="none">
      {/* Selected location */}
      <Pressable
        onPress={() => {
          setOpen(current => !current);
        }}
        className="rounded-xl border border-border bg-muted/30 px-4 py-4"
      >
        <HStack
          align="center"
          gap="md"
        >
          <View className="h-11 w-11 items-center justify-center rounded-full bg-muted">
            <Ionicons
              name="location-outline"
              size={21}
            />
          </View>

          <View className="flex-1">
            <Text className="text-base font-semibold text-foreground">
              {value.city}
            </Text>

            <Text className="mt-0.5 text-sm text-muted-foreground">
              {value.country}
            </Text>
          </View>

          <Ionicons
            name={
              open
                ? "chevron-up"
                : "chevron-down"
            }
            size={19}
          />
        </HStack>
      </Pressable>

      {/* Dropdown */}
      {open && (
        <VStack
          gap="none"
          className="mt-2 overflow-hidden rounded-xl border border-border bg-muted/20"
        >
          {/* Search input */}
          <View className="border-b border-border px-3 py-3">
            <View className="flex-row items-center rounded-lg bg-muted/50 px-3">
              <Ionicons
                name="search-outline"
                size={19}
              />

              <TextInput
                value={search}
                onChangeText={setSearch}
                placeholder={placeholder}
                placeholderTextColor="#999"
                autoCorrect={false}
                autoCapitalize="words"
                returnKeyType="search"
                className="ml-2 h-11 flex-1 text-[15px] text-foreground"
              />

              {search.length > 0 && (
                <Pressable
                  onPress={() => {
                    setSearch("");
                    setDebouncedSearch("");
                  }}
                  className="p-1"
                >
                  <Ionicons
                    name="close-circle"
                    size={19}
                  />
                </Pressable>
              )}
            </View>
          </View>

          {/* Loading */}
          {loading && (
            <View className="items-center px-4 py-6">
              <ActivityIndicator />

              <Text className="mt-2 text-sm text-muted-foreground">
                Searching...
              </Text>
            </View>
          )}

          {/* Results */}
          {!loading &&
            debouncedSearch.length > 0 &&
            results.length > 0 && (
              <VStack gap="none">
                {results.map(city => {
                  const selected =
                    isSelected(city);

                  const country =
                    Country.getCountryByCode(
                      city.countryCode,
                    );

                  return (
                    <Pressable
                      key={String(city.id)}
                      onPress={() =>
                        selectLocation(city)
                      }
                      className="px-4 py-3.5"
                    >
                      <HStack
                        align="center"
                        gap="md"
                      >
                        <View className="h-9 w-9 items-center justify-center rounded-full bg-muted">
                          <Ionicons
                            name="location-outline"
                            size={17}
                          />
                        </View>

                        <View className="flex-1">
                          <Text
                            className={`text-[15px] ${
                              selected
                                ? "font-semibold"
                                : ""
                            } text-foreground`}
                          >
                            {city.name}
                          </Text>

                          <Text className="mt-0.5 text-[12px] text-muted-foreground">
                            {city.stateCode
                              ? `${city.stateCode}, `
                              : ""}
                            {country?.name ??
                              city.countryCode}
                          </Text>
                        </View>

                        {selected && (
                          <Ionicons
                            name="checkmark"
                            size={20}
                          />
                        )}
                      </HStack>
                    </Pressable>
                  );
                })}
              </VStack>
            )}

          {/* Empty state */}
          {!loading &&
            debouncedSearch.length > 0 &&
            results.length === 0 && (
              <View className="px-4 py-8">
                <Ionicons
                  name="location-outline"
                  size={28}
                  className="self-center text-muted-foreground"
                />

                <Text className="mt-2 text-center text-sm text-muted-foreground">
                  No cities found
                </Text>
              </View>
            )}

          {/* Initial state */}
          {!loading &&
            debouncedSearch.length === 0 && (
              <View className="px-4 py-6">
                <Text className="text-center text-sm text-muted-foreground">
                  Search for a city
                </Text>
              </View>
            )}
        </VStack>
      )}
    </VStack>
  );
}