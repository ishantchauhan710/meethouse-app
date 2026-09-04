import {
    GENDER_OPTIONS,
    LOOKING_FOR_OPTIONS
} from "@/src/constants/data";
import { pickImage } from "@/src/services/media";
import { useUserStore } from "@/src/store/user";
import { Gender, Interest, LookingFor } from "@/src/types/app";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { router } from "expo-router";
import { useMemo, useState } from "react";
import { View } from "react-native";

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
import { VStack } from "../components/ui/Stack";
import Text from "../components/ui/Text";
import TextField from "../components/ui/TextField";
import { userRepository } from "../repository";
import { uploadProfilePhoto } from "../services/db/storage";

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
        useState<MeetupFrequency>(
            user?.meetupFrequency ?? "whenever"
        )

    const [meetupPlaces, setMeetupPlaces] = useState<string[]>(
        user?.meetupPlaces ?? []
    );

    const [saving, setSaving] = useState(false);

    const isDirty = useMemo(() => {
        const originalDob = user?.dateOfBirth
            ? new Date(user.dateOfBirth).getTime()
            : null;

        const currentDob = dob
            ? dob.getTime()
            : null;

        return (
            name !== (user?.displayName ?? "") ||
            bio !== (user?.bio ?? "") ||
            photo !== user?.profilePictureUrl ||
            JSON.stringify(interests) !== JSON.stringify(user?.interests ?? []) ||
            JSON.stringify(lookingFor) !== JSON.stringify(user?.lookingFor ?? []) ||
            gender !== user?.gender ||
            occupation !== user?.occupation ||
            currentDob !== originalDob ||
            zodiac !== user?.zodiac ||
            religiousBelief !== user?.religiousBelief ||
            JSON.stringify(languages) !== JSON.stringify(user?.languages ?? []) ||
            JSON.stringify(vibes) !== JSON.stringify(user?.vibes ?? []) ||
            meetupFrequency !== user?.meetupFrequency
        );
    }, [
        name,
        bio,
        photo,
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
        meetupFrequency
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
        setDob(date);
        setAge(String(calculateAge(date)));
    }

    async function handleSelectPhoto() {
        const uri = await pickImage();

        if (uri) {
            setPhoto(uri);
        }
    }


    async function handleSave() {
        if (!user?.id || !name.trim() || !bio.trim()) {
            return;
        }

        try {
            setSaving(true);

            let profilePictureUrl = user.profilePictureUrl;

            // Upload only when the profile photo was changed.
            if (photo && photo !== user.profilePictureUrl) {
                profilePictureUrl = await uploadProfilePhoto(
                    user.id,
                    photo
                );
            }

            let updateObj: Partial<typeof user> = {
                displayName: name.trim(),
                age: Number(age),
                dateOfBirth: dob?.toISOString(),
                bio: bio.trim(),
                interests: interests,
                lookingFor: lookingFor,
                gender: gender!,
                occupation: occupation!,
                profilePictureUrl,
            }

            if (religiousBelief !== undefined) {
                updateObj.religiousBelief = religiousBelief;
            }

            if (zodiac !== undefined) {
                updateObj.zodiac = zodiac;
            }

            if (languages.length > 0) {
                updateObj.languages = languages;
            }

            await userRepository.updateUser(user.id, updateObj);

            router.back();
        } catch (error) {
            console.error("Failed to update profile:", error);
        } finally {
            setSaving(false);
        }
    }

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
                    className="px-1 py-2" >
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

                        {/* Basic information */}
                        <Section title="About you">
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
                                    Keep it natural. A few genuine words are
                                    better than a perfect introduction. Max 150 chars.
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

                                <Text className="text-base font-semibold text-foreground">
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
                                <Text className="text-[15px] font-semibold text-foreground">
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
                                <Text className="text-[15px] font-semibold text-foreground">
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
            </View>
        </AppScreen>
    );
}