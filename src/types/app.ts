import { Ionicons } from "@expo/vector-icons";
import { ComponentProps } from "react";
import { GENDER_OPTIONS, INTEREST_OPTIONS, LOOKING_FOR_OPTIONS, OCCUPATION_OPTIONS } from "../constants/data";
import { User, UserLocation } from "./db";

export type AppIcon = ComponentProps<typeof Ionicons>["name"]

export type Interest = typeof INTEREST_OPTIONS[number];
export type LookingFor = typeof LOOKING_FOR_OPTIONS[number];
export type Gender = typeof GENDER_OPTIONS[number];
export type Occupation = typeof OCCUPATION_OPTIONS[number];
export type AccountStatus = "active" | "blocked";

export type LocationData = {
    latitude: number;
    longitude: number;
    latitudeDelta?: number;
    longitudeDelta?: number;
    geohash?: string;
};


export interface LocatedUser {
    user: User;
    location: UserLocation;
}
