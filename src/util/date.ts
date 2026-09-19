import { Timestamp } from "@react-native-firebase/firestore";
import { Message } from "../types/db";

export function getRelativeTime(date: Date | null | undefined) {
    if (!date) return "";

    const diff = Math.floor((Date.now() - date.getTime()) / 1000);

    if (diff < 60) return `${diff}s ago`;

    const minutes = Math.floor(diff / 60);
    if (minutes < 60) return `${minutes}m`;

    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h`;

    const days = Math.floor(hours / 24);
    if (days < 7) return `${days}d`;

    const weeks = Math.floor(days / 7);
    if (weeks < 5) return `${weeks}w`;

    const months = Math.floor(days / 30);
    if (months < 12) return `${months}mo`;

    return `${Math.floor(days / 365)}y`;
}

export function getRelativeMapTime(
    date: Date | undefined | null,
    now: number = Date.now()
) {
    if (!date) return "";

    const diff = Math.max(
        0,
        Math.floor((now - date.getTime()) / 1000)
    );


    if (diff < 5) {
        return `Just now`;
    }


    if (diff < 60) {
        const seconds = Math.floor(diff / 5) * 5;
        return `${seconds}s ago`;
    }

    const minutes = Math.floor(diff / 60);
    if (minutes < 60) return `${minutes}m ago`;

    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;

    const days = Math.floor(hours / 24);
    if (days < 7) return `${days}d ago`;

    const weeks = Math.floor(days / 7);
    if (weeks < 5) return `${weeks}w ago`;

    const months = Math.floor(days / 30);
    if (months < 12) return `${months}mo ago`;

    return `${Math.floor(days / 365)}y ago`;
}

export function formatChatTime(
    timestamp?: Timestamp | Date | null
): string {
    if (!timestamp) return "";

    const date = timestamp instanceof Date ? timestamp : timestamp.toDate();
    const now = new Date();

    const isToday =
        date.getDate() === now.getDate() &&
        date.getMonth() === now.getMonth() &&
        date.getFullYear() === now.getFullYear();

    if (isToday) {
        return date.toLocaleTimeString([], {
            hour: "numeric",
            minute: "2-digit",
        });
    }

    const yesterday = new Date(now);
    yesterday.setDate(now.getDate() - 1);

    const isYesterday =
        date.getDate() === yesterday.getDate() &&
        date.getMonth() === yesterday.getMonth() &&
        date.getFullYear() === yesterday.getFullYear();

    if (isYesterday) {
        return "Yesterday";
    }

    const sameYear = date.getFullYear() === now.getFullYear();

    return date.toLocaleDateString([], {
        month: "short",
        day: "numeric",
        ...(sameYear ? {} : { year: "numeric" }),
    });
}
export function formatLastSeen(lastSeen?: number | null): string {
    if (!lastSeen) return "";

    const diff = Math.floor((Date.now() - lastSeen) / 1000);

    if (diff < 60) {
        return "Just now";
    }

    const minutes = Math.floor(diff / 60);
    if (minutes < 60) {
        return `${minutes} min ago`;
    }

    const hours = Math.floor(minutes / 60);
    if (hours < 24) {
        return `${hours} hour${hours > 1 ? "s" : ""} ago`;
    }

    const days = Math.floor(hours / 24);
    if (days < 7) {
        return `${days} day${days > 1 ? "s" : ""} ago`;
    }

    const weeks = Math.floor(days / 7);
    if (weeks < 5) {
        return `${weeks} week${weeks > 1 ? "s" : ""} ago`;
    }

    const months = Math.floor(days / 30);
    if (months < 12) {
        return `${months} month${months > 1 ? "s" : ""} ago`;
    }

    const years = Math.floor(days / 365);
    return `${years} year${years > 1 ? "s" : ""} ago`;
}

export function isAtLeast18(dob: Date | FirebaseFirestore.Timestamp): boolean {
    const date = dob instanceof Date ? dob : dob.toDate();
    const today = new Date();

    let age = today.getFullYear() - date.getFullYear();

    if (
        today.getMonth() < date.getMonth() ||
        (today.getMonth() === date.getMonth() &&
            today.getDate() < date.getDate())
    ) {
        age--;
    }

    return age >= 18;
}

export function formatDate(date: Date | string | number): string {
    const d = new Date(date);

    const day = d.getDate();
    const suffix =
        day % 10 === 1 && day !== 11
            ? "st"
            : day % 10 === 2 && day !== 12
                ? "nd"
                : day % 10 === 3 && day !== 13
                    ? "rd"
                    : "th";

    const month = d.toLocaleString("en-US", {
        month: "short",
    });

    const year = d.getFullYear();

    const time = d.toLocaleString("en-US", {
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
    });

    return `${day}${suffix} ${month} ${year}, ${time.toLowerCase()}`;
}


export function getMessageDate(message: Message) {
    if (!message.createdAt) return null;

    return message.createdAt instanceof Date
        ? message.createdAt
        : message.createdAt.toDate();
};

export function isSameDay(a: Date, b: Date) {
    return a.getFullYear() === b.getFullYear() &&
        a.getMonth() === b.getMonth() &&
        a.getDate() === b.getDate()

};

export function formatDateSeparator(date: Date) {
    return date.toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
    });
};