import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { useEffect, useState } from "react";
import AppScreen from "../components/ui/AppScreenOld";
import Button from "../components/ui/Button";
import ChipGroup from "../components/ui/ChipGroup";
import Pressable from "../components/ui/Pressable";
import SectionHeader from "../components/ui/SectionHeader";
import { VStack } from "../components/ui/Stack";
import TextField from "../components/ui/TextField";
import {
    GENDER_OPTIONS,
    INTEREST_OPTIONS,
    LOOKING_FOR_OPTIONS,
    OCCUPATION_OPTIONS,
} from "../constants/data";
import { showError, showSuccess } from "../lib/toast";
import { authRepository, userRepository } from "../repository";
import { uploadProfilePhoto } from "../services/db/storage";
import { pickImage } from "../services/media";
import { useUserStore } from "../store/user";
import { Gender, Interest, LookingFor, Occupation } from "../types/app";

export default function ProfileScreen() {

    const { user, setUser } = useUserStore();

    const [loading, setLoading] = useState(false);

    const [name, setName] = useState(user?.displayName ?? "");
    const [age, setAge] = useState(
        user?.age ? String(user.age) : ""
    );
    const [bio, setBio] = useState(user?.bio ?? "");
    const [interests, setInterests] = useState<Interest[]>(
        user?.interests ?? []
    );
    const [lookingFor, setLookingFor] = useState<LookingFor[]>(
        user?.lookingFor ?? []
    );
    const [gender, setGender] = useState<Gender | undefined>(
        user?.gender
    );
    const [occupation, setOccupation] = useState<Occupation | undefined>(
        user?.occupation
    );
    const [photo, setPhoto] = useState<string | undefined>(
        user?.profilePictureUrl
    );

    // Keep form in sync if user is loaded later
    useEffect(() => {
        if (!user) return;

        setName(user.displayName);
        setAge(String(user.age));
        setBio(user.bio);
        setInterests(user.interests);
        setLookingFor(user.lookingFor);
        setGender(user.gender);
        setOccupation(user.occupation);
        setPhoto(user.profilePictureUrl);
    }, [user]);


    async function handleSelectPhoto() {
        const uri = await pickImage();
        if (uri) setPhoto(uri);
    }

    async function handleLogout() {
        await authRepository.logout();
    }

    async function handleUpdateProfile() {
        if (!user) {
            showError("User not found");
            return;
        }

        const trimmedName = name.trim();
        const trimmedAge = age.trim();
        const ageNumber = Number(trimmedAge);

        // Validation
        if (!trimmedName) {
            showError("Name is required");
            return;
        }

        if (trimmedName.length < 2) {
            showError("Name must be at least 2 characters");
            return;
        }

        if (trimmedName.length > 50) {
            showError("Name cannot exceed 50 characters");
            return;
        }

        if (!trimmedAge || !Number.isInteger(ageNumber)) {
            showError("Enter a valid age");
            return;
        }

        if (ageNumber < 18) {
            showError("You must be at least 18 years old");
            return;
        }

        if (ageNumber > 120) {
            showError("Enter a realistic age");
            return;
        }

        if (interests.length === 0) {
            showError("Select at least one interest");
            return;
        }

        if (lookingFor.length === 0) {
            showError("Select what you're looking for");
            return;
        }

        if (!gender) {
            showError("Select your gender");
            return;
        }

        if (!occupation) {
            showError("Select your occupation");
            return;
        }

        try {
            setLoading(true);

            let profilePictureUrl = user.profilePictureUrl;

            // Only upload if photo changed
            // TODO: Delete old profile picture
            if (photo && photo !== user.profilePictureUrl) {
                profilePictureUrl = await uploadProfilePhoto(
                    user.id,
                    photo
                );
            }

            const updates = {
                displayName: trimmedName,
                age: ageNumber,
                bio: bio.trim(),
                interests,
                lookingFor,
                gender,
                occupation,
                profilePictureUrl,
            };

            await userRepository.updateUser(user.id, updates);

            // Update Zustand immediately
            setUser({
                ...user,
                ...updates,
            });

            showSuccess("Profile updated");
        } catch (error) {
            console.error("Update profile error:", error);
            showError("Failed to update profile");
        } finally {
            setLoading(false);
        }
    }

    return (
        <AppScreen loading={loading}>

            {/* Photo Picker */}
            <VStack gap="md" align="center">
                <Pressable onPress={handleSelectPhoto} className="relative">
                    <Image
                        source={
                            photo
                                ? { uri: photo }
                                : require("@/assets/images/avatar-placeholder.png")
                        }
                        style={{
                            width: 120,
                            height: 120,
                            borderRadius: 90,
                            borderWidth: 3,
                            borderColor: "#e5e7eb", // neutral border
                        }}
                        contentFit="cover"
                    />
                    <VStack
                        align="center"
                        justify="center"
                        className="absolute bottom-2 right-2 h-12 w-12 rounded-full bg-gradient-to-r from-pink-500 to-red-500 shadow-md"
                    >
                        <MaterialCommunityIcons name="camera" size={22} color="white" />
                    </VStack>
                </Pressable>
            </VStack>


            {/* Form Fields */}
            <VStack gap="xl" className="mt-4">
                <TextField
                    label="Name"
                    value={name}
                    onChangeText={setName}
                    placeholder="Your name"
                />
                <TextField
                    label="Age"
                    value={age}
                    onChangeText={setAge}
                    keyboardType="number-pad"
                    placeholder="Age"
                />
                <TextField
                    label="Bio"
                    value={bio}
                    onChangeText={setBio}
                    placeholder="Tell people about yourself..."
                    multiline
                    maxLength={150}
                />
            </VStack>

            {/* Interests */}
            <VStack gap="lg" className="mt-10">
                <SectionHeader
                    title="Interests"
                    description="Select up to 5"
                    align="start"
                />
                <ChipGroup
                    options={INTEREST_OPTIONS}
                    value={interests}
                    onChange={setInterests}
                    max={5}
                />
            </VStack>

            {/* Looking For */}
            <VStack gap="lg" className="mt-8">
                <SectionHeader
                    title="Looking For"
                    description="Select up to 3"
                    align="start"
                />
                <ChipGroup
                    options={LOOKING_FOR_OPTIONS}
                    value={lookingFor}
                    onChange={setLookingFor}
                    max={3}
                />
            </VStack>

            {/* Gender & Occupation */}
            <VStack gap="lg" className="mt-8">
                <SectionHeader title="Details" align="start" />
                <ChipGroup
                    label="Gender"
                    options={GENDER_OPTIONS}
                    value={gender}
                    onChange={setGender}
                    multiple={false}
                />
                <ChipGroup
                    label="Occupation"
                    options={OCCUPATION_OPTIONS}
                    value={occupation}
                    onChange={(val) => val && setOccupation(val)}
                    multiple={false}
                />
            </VStack>


            {/* Save Button */}
            <Button variant="primary" className="mt-10" onPress={handleUpdateProfile}>
                Save
            </Button>


            {/* Logout */}
            <Button variant="outline" className="mt-4" onPress={handleLogout}>
                Logout
            </Button>
        </AppScreen>
    );
}
