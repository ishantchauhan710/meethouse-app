import {
    GENDER_OPTIONS,
    LOOKING_FOR_OPTIONS
} from "@/src/constants/data";
import { pickImage, pickImages } from "@/src/services/media";
import { useUserStore } from "@/src/store/user";
import { Gender, Interest, LookingFor } from "@/src/types/app";
import { router } from "@/src/util/router";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { useEffect, useMemo, useState } from "react";
import { View } from "react-native";

import Sortable, {
    type SortableGridRenderItem,
} from "react-native-sortables";
import InterestInput from "../components/create-profile/InterestInput";
import LanguagesSpokenBottomSheet from "../components/sheets/LanguagesSpokenBottomSheet";
import MeetupFrequencyBottomSheet, { MeetupFrequency } from "../components/sheets/MeetupFrequencyBottomSheet";
import MeetupPlaceBottomSheet from "../components/sheets/MeetupPlaceBottomSheet";
import ReligiousBeliefPickerBottomSheet, { ReligiousBelief } from "../components/sheets/ReligiousBeliefs";
import VibeBottomSheet from "../components/sheets/VibePickerBottomSheet";
import ZodiacPickerBottomSheet, { ZodiacSign } from "../components/sheets/ZodiacPickerBottomSheet";
import AppScreen from "../components/ui/AppScreen";
import ChipGroup from "../components/ui/ChipGroup";
import DatePicker from "../components/ui/DatePicker";
import Pressable from "../components/ui/Pressable";
import { HStack, VStack } from "../components/ui/Stack";
import Text from "../components/ui/Text";
import TextField from "../components/ui/TextField";
import { useImagePreview } from "../providers/ImageViewProvider";
import { userPrivateRepository, userRepository } from "../repository";
import { deleteProfilePhoto, uploadProfilePhoto, uploadProfilePhotos } from "../services/db/storage";
import { isAtLeast18 } from "../util/date";
import { showInfo } from "../util/toast";

function Section({
    title,
    children,
}: {
    title?: string;
    children: React.ReactNode;
}) {
    return (
        <VStack gap="md" className="mt-8">
            {title && <Text className="text-base font-bold uppercase tracking-wider text-muted-foreground">
                {title}
            </Text>}

            <VStack gap="md">{children}</VStack>
        </VStack>
    );
}

function Divider() {
    return <View className="h-px bg-border/50" />;
}

export default function EditProfileScreen() {
    const { user } = useUserStore();

    /*
     * Keep the form local so cancelling/back navigation
     * doesn't immediately mutate the profile.
     */
    const [name, setName] = useState(user?.displayName ?? "");
    const [bio, setBio] = useState(user?.bio ?? "");

    const [photo, setPhoto] = useState<string | undefined>(
        user?.profilePictureUrl,
    );

    const [dob, setDob] = useState<Date | null>(
        user?.dateOfBirth ? new Date(user.dateOfBirth) : null,
    );

    const [age, setAge] = useState(
        user?.age ? String(user.age) : "",
    );

    const [interests, setInterests] = useState<Interest[]>(
        user?.interests ?? [],
    );

    const [lookingFor, setLookingFor] = useState<LookingFor[]>(
        user?.lookingFor ?? [],
    );

    const [gender, setGender] = useState<Gender | undefined>(
        user?.gender,
    );

    const [occupation, setOccupation] = useState<string | undefined>(
        user?.occupation,
    );

    const [zodiac, setZodiac] = useState<ZodiacSign | undefined>(
        user?.zodiac as ZodiacSign | undefined
    );

    const [religiousBelief, setReligiousBelief] = useState<ReligiousBelief | undefined>(
        user?.religiousBelief as ReligiousBelief | undefined
    );

    const [vibes, setVibes] = useState<string[]>(
        user?.vibes ?? [],
    );

    const [languages, setLanguages] = useState<string[]>(
        user?.languages ?? [],
    );

    const [meetupFrequency, setMeetupFrequency] =
        useState<MeetupFrequency | undefined>(
            user?.meetupFrequency ?? undefined
        )

    const [meetupPlaces, setMeetupPlaces] = useState<string[]>(
        user?.meetupPlaces ?? []
    );

    const [photos, setPhotos] = useState<string[]>(
        user?.profilePictureUrls ?? []
    );

    const [saving, setSaving] = useState(false);

    const isDirty = useMemo(() => {
        const originalDob = user?.dateOfBirth
            ? new Date(user.dateOfBirth).getTime()
            : null;

        const currentDob = dob
            ? dob.getTime()
            : null;

        // console.log("Old photos:", user?.profilePictureUrls);
        // console.log("New photos:", photos);

        return (
            name !== (user?.displayName ?? "") ||
            bio !== (user?.bio ?? "") ||
            photo !== user?.profilePictureUrl ||
            JSON.stringify(photos) !== JSON.stringify(user?.profilePictureUrls ?? []) ||
            JSON.stringify(interests) !== JSON.stringify(user?.interests ?? []) ||
            JSON.stringify(lookingFor) !== JSON.stringify(user?.lookingFor ?? []) ||
            gender !== user?.gender ||
            occupation !== user?.occupation ||
            currentDob !== originalDob ||
            zodiac !== user?.zodiac ||
            religiousBelief !== user?.religiousBelief ||
            JSON.stringify(languages) !== JSON.stringify(user?.languages ?? []) ||
            JSON.stringify(vibes) !== JSON.stringify(user?.vibes ?? []) ||
            meetupFrequency !== user?.meetupFrequency ||
            JSON.stringify(meetupPlaces) !== JSON.stringify(user?.meetupPlaces ?? [])
        );
    }, [
        name,
        bio,
        photo,
        photos,
        interests,
        lookingFor,
        gender,
        occupation,
        dob,
        user,
        zodiac,
        religiousBelief,
        languages,
        vibes,
        meetupFrequency,
        meetupPlaces
    ]);

    function calculateAge(date: Date) {
        const today = new Date();

        let calculatedAge =
            today.getFullYear() - date.getFullYear();

        const monthDifference =
            today.getMonth() - date.getMonth();

        if (
            monthDifference < 0 ||
            (monthDifference === 0 &&
                today.getDate() < date.getDate())
        ) {
            calculatedAge--;
        }

        return calculatedAge;
    }

    function handleDobChange(date: Date) {

        if (!isAtLeast18(date)) {
            showInfo("You must be at least 18 years old.");
            return;
        }

        setDob(date);
        setAge(String(calculateAge(date)));
    }

    async function handleSelectPhoto() {
        const uri = await pickImage();

        if (uri) {
            setPhoto(uri);
        }
    }


    // async function handleSave() {
    //     if (!user?.id || !name.trim() || !bio.trim()) {
    //         return;
    //     }

    //     try {
    //         setSaving(true);

    //         let profilePictureUrl = user.profilePictureUrl;

    //         // Upload only when the profile photo was changed.
    //         if (photo && photo !== user.profilePictureUrl) {
    //             profilePictureUrl = await uploadProfilePhoto(
    //                 user.id,
    //                 photo
    //             );
    //         }

    //         let updateObj: Partial<typeof user> = {
    //             displayName: name.trim(),
    //             age: Number(age),
    //             dateOfBirth: dob?.toISOString(),
    //             bio: bio.trim(),
    //             interests: interests,
    //             lookingFor: lookingFor,
    //             gender: gender!,
    //             occupation: occupation!,
    //             profilePictureUrl,
    //         }

    //         if (religiousBelief !== undefined) {
    //             updateObj.religiousBelief = religiousBelief;
    //         }

    //         if (zodiac !== undefined) {
    //             updateObj.zodiac = zodiac;
    //         }

    //         if (languages.length > 0) {
    //             updateObj.languages = languages;
    //         }

    //         await userRepository.updateUser(user.id, updateObj);

    //         router.back();
    //     } catch (error) {
    //         console.error("Failed to update profile:", error);
    //     } finally {
    //         setSaving(false);
    //     }
    // }

    async function handleSave() {
        if (!user?.id || !name.trim() || !bio.trim()) {
            showInfo("Please fill in bio and name.");
            return;
        }

        try {
            setSaving(true);

            /*
             * ─────────────────────────────────────
             * PRIMARY PROFILE PHOTO
             * ─────────────────────────────────────
             */

            let profilePictureUrl = user.profilePictureUrl;

            const primaryPhotoChanged =
                photo &&
                photo !== user.profilePictureUrl &&
                !photo.startsWith("http");

            if (primaryPhotoChanged) {
                profilePictureUrl = await uploadProfilePhoto(
                    user.id,
                    photo
                );

                // Delete old primary photo after successful upload.
                if (user.profilePictureUrl) {
                    try {
                        await deleteProfilePhoto(
                            user.profilePictureUrl
                        );
                    } catch (error) {
                        console.warn(
                            "Failed to delete old profile photo:",
                            error
                        );
                    }
                }
            }

            /*
             * ─────────────────────────────────────
             * ADDITIONAL PHOTOS
             * ─────────────────────────────────────
             */

            const originalPhotos =
                user.profilePictureUrls ?? [];

            // Remove blank/invalid values first.
            const cleanedPhotos = photos.filter(
                (url) =>
                    typeof url === "string" &&
                    url.trim().length > 0
            );

            const existingPhotos =
                cleanedPhotos.filter(
                    (url) =>
                        url.startsWith("http://") ||
                        url.startsWith("https://")
                );

            const newLocalPhotos =
                cleanedPhotos.filter(
                    (url) =>
                        !url.startsWith("http://") &&
                        !url.startsWith("https://")
                );

            /*
             * Upload newly selected photos.
             */
            const uploadedPhotos =
                newLocalPhotos.length > 0
                    ? await uploadProfilePhotos(
                        user.id,
                        newLocalPhotos
                    )
                    : [];

            /*
             * Final additional photo list.
             */
            const finalPhotos = [
                ...existingPhotos,
                ...uploadedPhotos,
            ]
                .filter(
                    (url) =>
                        typeof url === "string" &&
                        url.trim().length > 0
                )
                .slice(0, MAX_ADDITIONAL_PHOTOS);

            /*
             * Find additional photos removed
             * from the editor.
             */
            const removedPhotos =
                originalPhotos.filter(
                    (url) =>
                        typeof url === "string" &&
                        url.trim().length > 0 &&
                        !finalPhotos.includes(url)
                );

            /*
             * Delete removed additional photos.
             */
            await Promise.allSettled(
                removedPhotos.map((url) =>
                    deleteProfilePhoto(url)
                )
            );

            /*
             * ─────────────────────────────────────
             * CLEAN OPTIONAL VALUES
             * ─────────────────────────────────────
             */

            const cleanString = (
                value: string | undefined | null
            ) => {
                const cleaned = value?.trim();
                return cleaned ? cleaned : undefined;
            };

            const cleanArray = <T,>(value: T[] | undefined | null) => {
                if (!value) return undefined;

                const cleaned = value.filter((item) => {
                    if (typeof item === "string") {
                        return item.trim().length > 0;
                    }

                    return item !== undefined && item !== null;
                });

                return cleaned.length > 0 ? cleaned : undefined;
            };

            const cleanName = cleanString(name);
            const cleanBio = cleanString(bio);
            const cleanOccupation = cleanString(occupation);
            const cleanProfilePictureUrl =
                cleanString(profilePictureUrl);

            /*
             * ─────────────────────────────────────
             * FIRESTORE UPDATE
             * ─────────────────────────────────────
             *
             * Only non-empty values are added.
             */

            const updateObj: Partial<typeof user> = {
                displayName: cleanName!,
                bio: cleanBio!,
                age: Number(age),
                interests: cleanArray(interests),
                lookingFor: cleanArray(lookingFor),
                profilePictureUrls: finalPhotos,
            };

            // Date of birth lives in the private profile document,
            // never in the public user document.
            const dobIso = dob ? dob.toISOString() : undefined;

            // Only add optional string values when non-empty.
            if (cleanOccupation) {
                updateObj.occupation = cleanOccupation;
            }

            if (gender) {
                updateObj.gender = gender;
            }

            if (cleanProfilePictureUrl) {
                updateObj.profilePictureUrl =
                    cleanProfilePictureUrl;
            }

            if (zodiac) {
                updateObj.zodiac = zodiac;
            }

            if (religiousBelief) {
                updateObj.religiousBelief =
                    religiousBelief;
            }

            // Only save non-empty arrays.
            const cleanLanguages = cleanArray(languages);
            if (cleanLanguages) {
                updateObj.languages = cleanLanguages;
            }

            const cleanVibes = cleanArray(vibes);
            if (cleanVibes) {
                updateObj.vibes = cleanVibes;
            }

            const cleanMeetupPlaces =
                cleanArray(meetupPlaces);

            if (cleanMeetupPlaces) {
                updateObj.meetupPlaces =
                    cleanMeetupPlaces;
            }

            // meetupFrequency has a valid default in your state,
            // so only save it when actually present.
            if (meetupFrequency) {
                updateObj.meetupFrequency =
                    meetupFrequency;
            }

            /*
             * ─────────────────────────────────────
             * FIRESTORE UPDATE
             * ─────────────────────────────────────
             */

            await userRepository.updateUser(
                user.id,
                updateObj
            );

            if (dobIso) {
                await userPrivateRepository.updateUserPrivate(
                    user.id,
                    { dateOfBirth: dobIso },
                );
            }

            /*
             * Update local Zustand state.
             */
            useUserStore.setState((state) => ({
                user: state.user
                    ? {
                        ...state.user,
                        ...updateObj,
                        ...(dobIso ? { dateOfBirth: dobIso } : {}),
                    }
                    : state.user,
            }));

            router.back();
        } catch (error) {
            console.error(
                "Failed to update profile:",
                error
            );
        } finally {
            setSaving(false);
        }
    }

    const MAX_ADDITIONAL_PHOTOS = 6;

    async function handleAddPhotos() {
        const remaining =
            MAX_ADDITIONAL_PHOTOS - photos.length;

        if (remaining <= 0) {
            return;
        }

        const selected = await pickImages(remaining);

        if (!selected.length) {
            return;
        }

        setPhotos((current) =>
            [...current, ...selected].slice(
                0,
                MAX_ADDITIONAL_PHOTOS
            )
        );
    }

    function removePhoto(index: number) {
        setPhotos((current) =>
            current.filter((_, i) => i !== index)
        );
    }

    const photoGridData = useMemo(() => {
        return Array.from({ length: 6 }, (_, index) => ({
            id: photos[index] ? `photo-${photos[index]}` : `empty-${index}`,
            uri: photos[index] ?? null,
            index,
        }));
    }, [photos]);

    const renderPhotoItem: SortableGridRenderItem<{ id: string; uri: string | null; index: number }> = ({
        item,
    }) => {
        if (item.uri) {
            return (
                <View className="relative aspect-square w-full overflow-hidden rounded-[18px] bg-muted">
                    <Pressable
                        onPress={() => openImagePreview(photos)}
                        className="h-full w-full"
                    >
                        <Image
                            source={{ uri: item.uri }}
                            contentFit="cover"
                            transition={150}
                            style={{ width: "100%", height: "100%" }}
                        />
                    </Pressable>

                    <View className="absolute inset-0 bg-black/5 pointer-events-none" />

                    <Pressable
                        onPress={() => removePhoto(item.index)}
                        hitSlop={8}
                        className="absolute right-2 top-2 h-7 w-7 items-center justify-center rounded-full bg-black/65"
                    >
                        <MaterialCommunityIcons
                            name="close"
                            size={15}
                            color="white"
                        />
                    </Pressable>
                </View>
            );
        }

        return (
            <Pressable
                onPress={handleAddPhotos}
                className="aspect-square w-full items-center justify-center rounded-[18px] border border-dashed border-border bg-muted/20 active:opacity-70"
            >
                <View className="h-9 w-9 items-center justify-center rounded-full bg-muted">
                    <MaterialCommunityIcons
                        name="plus"
                        size={21}
                        color="#8B8B8B"
                    />
                </View>

                <Text className="mt-1.5 text-[11px] font-medium text-muted-foreground">
                    Add photo
                </Text>
            </Pressable>
        );
    };

    const { openImagePreview } = useImagePreview();

    const [profileCompletionPercent, setProfileCompletionPercent] = useState(0);

    useEffect(() => {
        const fields = [
            { score: 40 }, // Default completion score
            { score: Math.min(photos.length, 6) * 5 }, // Max 30%

            { completed: !!occupation?.trim(), score: 3 },
            { completed: interests.length > 0, score: 6 },
            { completed: lookingFor.length > 0, score: 3 },
            { completed: !!zodiac, score: 2 },
            { completed: languages.length > 0, score: 3 },
            { completed: !!religiousBelief, score: 1 },
            { completed: vibes.length > 0, score: 2 },
            { completed: !!meetupFrequency, score: 2 },
            { completed: meetupPlaces.length > 0, score: 8 },
        ];

        const percentage = fields.reduce(
            (total, field) =>
                total + ("completed" in field
                    ? (field.completed ? field.score : 0)
                    : field.score),
            0
        );

        console.log("Percentage:", percentage);

        setProfileCompletionPercent(Math.min(percentage, 100));
    }, [
        photo,
        photos,
        name,
        dob,
        bio,
        gender,
        occupation,
        interests,
        lookingFor,
        zodiac,
        languages,
        religiousBelief,
        vibes,
        meetupFrequency,
        meetupPlaces,
    ]);

    return (
        <AppScreen
            showHeader
            showBackButton
            scrollable
            padding
            headerTitle="Edit Profile"
            headerRight={
                <Pressable onPress={handleSave}
                    disabled={!isDirty || saving}
                    className="px-1 py-2">
                    <Text className={`text-[15px] font-bold 
            ${isDirty && !saving ? "text-primary" : "text-muted-foreground"}`}>
                        {saving ? "Saving…" : "Save"} </Text>
                </Pressable>}
        >
            <View>

                <View className="flex-1">
                    <VStack
                        gap="none"
                        className="pb-12"
                    >
                        {/* Photos */}
                        <Section>
                            <Pressable
                                onPress={handleSelectPhoto}
                                className="self-center"
                            >
                                <View className="relative">
                                    <View className="h-32 w-32 overflow-hidden rounded-full bg-muted border border-border">
                                        <Image
                                            source={
                                                photo
                                                    ? { uri: photo }
                                                    : require("@/assets/images/avatar-placeholder.png")
                                            }
                                            contentFit="cover"
                                            style={{
                                                width: "100%",
                                                height: "100%",
                                            }}
                                        />
                                    </View>

                                    <View className="absolute bottom-[-4px] right-[-4px] h-10 w-10 items-center justify-center rounded-full border-[3px] border-background bg-foreground">
                                        <MaterialCommunityIcons
                                            name="pencil"
                                            size={17}
                                            color="white"
                                        />
                                    </View>
                                </View>
                            </Pressable>

                            <Text className="text-center text-[13px] text-muted-foreground">
                                Tap to change your profile photo
                            </Text>
                        </Section>

                        <Section>
                            <VStack gap="md">
                                {/* Header */}
                                <View className="flex-row items-center justify-between">
                                    <View>
                                        <Text className="text-base font-semibold text-foreground">
                                            Your photos
                                        </Text>

                                        <Text className="mt-0.5 text-xs text-muted-foreground">
                                            Add up to 6 photos
                                        </Text>
                                    </View>

                                    <View className="rounded-full bg-muted px-3 py-1.5">
                                        <Text className="text-xs font-semibold text-muted-foreground">
                                            {photos.length} / 6
                                        </Text>
                                    </View>
                                </View>

                                {/* Photo Grid */}
                                <Sortable.Grid
                                    columns={3}
                                    data={photoGridData}
                                    keyExtractor={(item) => item.id}
                                    renderItem={renderPhotoItem}
                                    rowGap={10}
                                    columnGap={10}
                                    onDragStart={() => console.log("Drag started")}
                                    onDragEnd={({ data }) => {
                                        const updatedPhotos = data
                                            .map((item) => item.uri)
                                            .filter((uri): uri is string => Boolean(uri));

                                        setPhotos(updatedPhotos);
                                    }}
                                />

                                {/* Footer hint */}
                                <View className="flex-row items-center justify-center">
                                    <MaterialCommunityIcons
                                        name="information-outline"
                                        size={14}
                                        color="#9CA3AF"
                                    />

                                    <Text className="ml-1.5 text-xs text-muted-foreground">
                                        Your first photo will be your profile picture
                                    </Text>
                                </View>
                            </VStack>
                        </Section>

                        {/* Basic information */}
                        <Section title="About you">
                            <VStack gap="sm">
                                <HStack className="items-center justify-between">
                                    <Text className="text-sm font-medium">
                                        Profile completion
                                    </Text>

                                    <Text className="text-sm font-semibold text-primary">
                                        {profileCompletionPercent}%
                                    </Text>
                                </HStack>

                                <View className="h-2 overflow-hidden rounded-full bg-muted">
                                    <View
                                        className="h-full rounded-full bg-primary"
                                        style={{ width: `${profileCompletionPercent}%` }}
                                    />
                                </View>

                                <Text className="text-xs text-muted-foreground">
                                    {profileCompletionPercent === 100
                                        ? "Great! Your profile is complete."
                                        : "Complete your details to make your profile more engaging."}
                                </Text>
                            </VStack>

                            <TextField
                                label="Name"
                                value={name}
                                onChangeText={setName}
                                placeholder="Your name"
                                startIcon="person-outline"
                            />

                            <DatePicker
                                value={dob}
                                onChange={handleDobChange}
                            />

                            <VStack gap="xs">
                                <TextField
                                    label="Bio"
                                    value={bio}
                                    onChangeText={setBio}
                                    placeholder="What are you into?"
                                    multiline
                                    maxLength={150}
                                    inputClassName="min-h-28"
                                />

                                <Text className="px-1 text-xs text-muted-foreground">
                                    Keep it natural. A few genuine words are better than a perfect
                                    introduction. Max 150 characters.
                                </Text>
                            </VStack>
                        </Section>

                        {/* Identity */}
                        <Section title="Details">
                            <ChipGroup
                                label="Gender"
                                options={GENDER_OPTIONS}
                                value={gender}
                                onChange={setGender}
                                multiple={false}
                            />

                            <Divider />

                            {/* <ChipGroup
                                label="What do you do?"
                                options={OCCUPATION_OPTIONS}
                                value={occupation}
                                onChange={(value) => {
                                    if (value !== undefined) {
                                        setOccupation(value);
                                    }
                                }}
                                multiple={false}
                            /> */}
                            <View className="gap-3">

                                <Text className="text-sm font-semibold text-foreground">
                                    What do you do?
                                </Text>
                                <TextField
                                    value={occupation || ""}
                                    onChangeText={setOccupation}
                                    placeholder="Eg. Engineer, Student, Artist"
                                    startIcon="briefcase-outline"
                                />

                            </View>
                        </Section>

                        {/* Interests */}
                        <Section title="Interests">
                            <VStack gap="xs">
                                <Text className="text-sm font-semibold text-foreground">
                                    What you're into
                                </Text>

                                <Text className="text-[13px] text-muted-foreground">
                                    Add up to 5
                                </Text>
                            </VStack>

                            <InterestInput
                                value={interests}
                                onChange={setInterests}
                                max={5}
                            />
                        </Section>

                        {/* Looking for */}
                        <Section title="Looking for">
                            <VStack gap="xs">
                                <Text className="text-sm font-semibold text-foreground">
                                    What brings you here?
                                </Text>

                                <Text className="text-[13px] text-muted-foreground">
                                    Pick up to 3
                                </Text>
                            </VStack>

                            <ChipGroup
                                options={LOOKING_FOR_OPTIONS}
                                value={lookingFor}
                                onChange={setLookingFor}
                                max={3}
                            />
                        </Section>

                        <Section title="Others">
                            <ZodiacPickerBottomSheet
                                value={zodiac}
                                onChange={setZodiac}
                            />

                            <LanguagesSpokenBottomSheet
                                value={languages}
                                onChange={setLanguages}
                                max={5}
                            />

                            <ReligiousBeliefPickerBottomSheet
                                value={religiousBelief}
                                onChange={setReligiousBelief}
                            />

                            <VibeBottomSheet
                                value={vibes}
                                onChange={setVibes}
                            />

                            <MeetupFrequencyBottomSheet
                                value={meetupFrequency}
                                onChange={setMeetupFrequency}
                            />

                            <MeetupPlaceBottomSheet
                                value={meetupPlaces}
                                onChange={setMeetupPlaces}
                            />


                        </Section>

                        {/* Bottom save */}
                        {/* <Pressable
                            onPress={handleSave}
                            disabled={!isDirty || saving}
                            className={`mt-10 h-14 items-center justify-center rounded-full ${isDirty && !saving
                                ? "bg-foreground"
                                : "bg-muted"
                                }`}
                        >
                            <Text
                                className={`text-[16px] font-bold ${isDirty && !saving
                                    ? "text-background"
                                    : "text-muted-foreground"
                                    }`}
                            >
                                {saving ? "Saving…" : "Save Changes"}
                            </Text>
                        </Pressable>

                        <Text className="mt-3 px-8 text-center text-xs leading-5 text-muted-foreground">
                            Your profile is what people use to get a feel for
                            you. Keep it genuine.
                        </Text> */}
                    </VStack>
                </View>
            </View >
        </AppScreen >
    );
}