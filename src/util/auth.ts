export function getAuthMethod(user: {
    phoneNumber: string | null;
    providerData: {
        providerId: string | null;
    }[];
}): "phone" | "email" {
    if (
        user.providerData.some(
            provider => provider.providerId === "phone"
        )
    ) {
        return "phone";
    }

    return "email";
}