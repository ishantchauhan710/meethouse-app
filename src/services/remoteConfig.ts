import { getApp } from "@react-native-firebase/app";
import {
    fetchAndActivate,
    getRemoteConfig,
    getValue,
} from "@react-native-firebase/remote-config";

const remoteConfig = getRemoteConfig(getApp());

export type Plan = {
    id: string;
    title: string;
    price: string;
    originalPrice?: string;
    subtitle: string;
    badge?: string;
    secondaryText?: string;
    featuresTitle?: string;
    features?: string[];
};

const DEFAULT_PLANS: Plan[] = [
    {
        id: "free",
        title: "Free Plan",
        price: "₹0",
        originalPrice: "",
        subtitle: "Free forever",
        secondaryText: "Get Started",
        featuresTitle: "FEATURES",
        features: [
            "Everything in basic",
            "Discover people up to 5 km away",
            "Ghost Mode",
            "Chat with nearby people",
            "Exclusive Meetup Feature",
            "Premium rewards",
        ],
    },
    // {
    //     id: "weekly",
    //     title: "Weekly Plan",
    //     price: "₹999",
    //     originalPrice: "₹1,799",
    //     subtitle: "for week",
    //     badge: "43% OFF",
    //     secondaryText: "Get Started",
    //     featuresTitle: "FEATURES",
    //     features: [
    //         "Everything in basic plus...",
    //         "Discover people up to 25 km away",
    //         "Ghost Mode & Anonymous Browsing",
    //         "Travel Mode",
    //         "Profile visitor insights",
    //         "Chat & in-app voice calls",
    //         "Exclusive Meetup Feature",
    //         "Premium rewards",
    //     ],
    // },
    // {
    //     id: "monthly",
    //     title: "Monthly Plan",
    //     price: "₹2,499",
    //     originalPrice: "₹4,999",
    //     subtitle: "for month",
    //     badge: "51% OFF",
    //     secondaryText: "Get Started",
    //     featuresTitle: "FEATURES",
    //     features: [
    //         "Everything in basic plus...",
    //         "Discover people up to 25 km away",
    //         "Ghost Mode & Anonymous Browsing",
    //         "Travel Mode",
    //         "Profile visitor insights",
    //         "Chat & in-app voice calls",
    //         "Exclusive Meetup Feature",
    //         "Premium rewards",
    //     ],
    // },
    // {
    //     id: "3-month",
    //     title: "3 Month Plan",
    //     price: "₹5,999",
    //     originalPrice: "₹14,999",
    //     subtitle: "for 3 months",
    //     badge: "61% OFF",
    //     secondaryText: "Get Started",
    //     featuresTitle: "FEATURES",
    //     features: [
    //         "Everything in basic plus...",
    //         "Discover people up to 25 km away",
    //         "Ghost Mode & Anonymous Browsing",
    //         "Travel Mode",
    //         "Profile visitor insights",
    //         "Chat & in-app voice calls",
    //         "Exclusive Meetup Feature",
    //         "Premium rewards",
    //     ],
    // },
    // {
    //     id: "semi-annual",
    //     title: "6 Month Plan",
    //     price: "₹8,999",
    //     originalPrice: "₹31,999",
    //     subtitle: "for 6 months",
    //     badge: "72% OFF",
    //     secondaryText: "Get Started",
    //     featuresTitle: "FEATURES",
    //     features: [
    //         "Everything in basic plus...",
    //         "Discover people up to 25 km away",
    //         "Ghost Mode & Anonymous Browsing",
    //         "Travel Mode",
    //         "Profile visitor insights",
    //         "Chat & in-app voice calls",
    //         "Exclusive Meetup Feature",
    //         "Premium rewards",
    //     ],
    // },
];

export async function initializeRemoteConfig() {
    remoteConfig.settings = {
        fetchTimeoutMillis: 60 * 1000,
        minimumFetchIntervalMillis: __DEV__
            ? 0
            : 60 * 60 * 1000,
    };

    try {
        await fetchAndActivate(remoteConfig);
    } catch (error) {
        console.warn("[RemoteConfig]", error);
    }
}

export function getLocationRefreshInterval() {
    const value =
        Number(
            getValue(
                remoteConfig,
                "location_refresh_interval"
            ).asString()
        ) || 5;

    return 10000; // value * 1000
}

export function getNearbyRadius() {
    const value =
        Number(
            getValue(
                remoteConfig,
                "nearby_radius"
            ).asString()
        ) || 5;

    return value;
}

export function getPremiumPlans(): Plan[] {
    try {
        const raw = getValue(
            remoteConfig,
            "premium_plans"
        ).asString();

        const parsed: unknown = JSON.parse(raw);

        if (
            Array.isArray(parsed) &&
            parsed.length > 0 &&
            parsed.every(
                (plan) =>
                    plan !== null &&
                    typeof plan === "object" &&
                    typeof plan.id === "string" &&
                    typeof plan.title === "string" &&
                    typeof plan.price === "string" &&
                    typeof plan.subtitle === "string"
            )
        ) {
            return parsed as Plan[];
        }
    } catch (error) {
        console.warn(
            "[RemoteConfig] Invalid premium_plans:",
            error
        );
    }

    return DEFAULT_PLANS;
}