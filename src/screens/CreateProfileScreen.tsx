import { Timestamp } from "@react-native-firebase/firestore";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  BackHandler,
  Keyboard,
  Platform,
  useWindowDimensions,
  View,
} from "react-native";
import OnboardingFooter from "../components/create-profile/OnboardingFooter";
import Step1 from "../components/create-profile/Step1";
import Step2 from "../components/create-profile/Step2";
import Step3 from "../components/create-profile/Step3";
import Step4 from "../components/create-profile/Step4";
import AppScreen from "../components/ui/AppScreen";
import { HStack, VStack } from "../components/ui/Stack";
import Text from "../components/ui/Text";
import { useTheme } from "../providers/ThemeProvider";
import { authRepository, rewardRepository, userRepository } from "../repository";
import { uploadProfilePhoto } from "../services/db/storage";
import { useAuthStore } from "../store/auth";
import { useUserStore } from "../store/user";
import { Gender, Interest, LookingFor, Occupation } from "../types/app";
import { showError } from "../util/toast";

// Bottom padding that lifts the fixed Continue footer above the keyboard
// by exactly the part of the keyboard height the window did NOT already
// shrink for: on iOS the window never shrinks, so the full keyboard
// height is applied; on Android adjustResize usually shrinks the
// window, in which case nothing extra is needed — but with edge-to-edge
// the shrink does not always happen, and this covers the difference
// instead of double-counting it.
function useFooterKeyboardPadding(): number {
  const { height: windowHeight } = useWindowDimensions();
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const fullHeightRef = useRef(windowHeight);

  useEffect(() => {
    if (keyboardHeight === 0) {
      fullHeightRef.current = windowHeight;
    }
  }, [keyboardHeight, windowHeight]);

  useEffect(() => {
    const showEvent =
      Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow";
    const hideEvent =
      Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide";

    const showSubscription = Keyboard.addListener(showEvent, (keyboardEvent) => {
      setKeyboardHeight(keyboardEvent.endCoordinates.height);
    });
    const hideSubscription = Keyboard.addListener(hideEvent, () => {
      setKeyboardHeight(0);
    });

    return () => {
      showSubscription.remove();
      hideSubscription.remove();
    };
  }, []);

  const windowShrink = Math.max(0, fullHeightRef.current - windowHeight);
  return Math.max(0, keyboardHeight - windowShrink);
}

// Multi-step profile creation. All steps share ONE Continue footer,
// rendered fixed below the scrollable content (outside AppScreen) and
// lifted above the keyboard, so the keyboard can never cover it — the
// per-step footers inside the scroll view used to be hidden behind the
// keyboard on step 1.
export default function CreateProfileScreen() {
  const { authUser } = useAuthStore();
  const { setUser } = useUserStore();

  async function handleLogout() {
    await authRepository.logout();
  }


  const [step, setStep] = useState(1);

  const [name, setName] = useState("");
  const [dob, setDob] = useState<Date | null>(null);
  const [age, setAge] = useState("");
  const [bio, setBio] = useState("");
  const [interests, setInterests] = useState<Interest[]>([]);
  const [lookingFor, setLookingFor] = useState<LookingFor[]>([]);
  const [gender, setGender] = useState<Gender | undefined>(undefined);
  const [referralId, setReferralId] = useState("");
  const [occupation, setOccupation] = useState<Occupation | undefined>(undefined);
  const [photo, setPhoto] = useState<string | undefined>(undefined);

  const [loading, setLoading] = useState(false);

  const theme = useTheme();

  // Lifts the fixed footer above the keyboard (see useFooterKeyboardPadding).
  const footerKeyboardPadding = useFooterKeyboardPadding();

  useFocusEffect(
    useCallback(() => {
      const onBackPress = () => {
        if (step > 1) {
          setStep((prev) => prev - 1);
          return true; // handled
        }

        return false; // leave the screen
      };

      const subscription = BackHandler.addEventListener(
        "hardwareBackPress",
        onBackPress
      );

      return () => subscription.remove();
    }, [step])
  );

  function handleGoBack() {

    if (step === 1) {
      // Logout the user if they are on the first step and press back
      handleLogout();
      return;
    }

    if (step > 1) {
      setStep((prev) => prev - 1);
      return;
    }

    router.back();
  }

  function handleStepChange(nextStep: number) {
    Keyboard.dismiss();

    let errMsg = "";

    if (nextStep === 2) {
      const trimmedName = name.trim();
      const trimmedAge = age.trim();
      const ageNumber = Number(trimmedAge);

      if (!trimmedName) {
        errMsg = "Name is required";
      } else if (trimmedName.length < 2) {
        errMsg = "Name must be at least 2 characters";
      } else if (trimmedName.length > 50) {
        errMsg = "Name cannot exceed 50 characters";
      } else if (!trimmedAge) {
        errMsg = "Age is required";
      } else if (!Number.isInteger(ageNumber)) {
        errMsg = "Enter a valid age";
      } else if (ageNumber < 18) {
        errMsg = "You must be at least 18 years old";
      } else if (ageNumber > 120) {
        errMsg = "Enter a realistic age";
      }
    } else if (nextStep === 3) {
      if (interests.length === 0) {
        errMsg = "Select at least one interest";
      } else if (lookingFor.length === 0) {
        errMsg = "Select what you're looking for";
      }
    } else if (nextStep === 4) {
      if (!gender) {
        errMsg = "Select your gender";
      } else if (!occupation) {
        errMsg = "Select your occupation";
      }
    } else if (nextStep === 5) {
      if (!photo) {
        errMsg = "Upload a photo";
      }
    }

    if (errMsg) {
      showError(errMsg);
      return;
    }

    if (nextStep < 5) {
      setStep(nextStep);
    } else {
      handleCreateProfile()
    }

  }

  async function handleCreateProfile() {
    if (!authUser || !photo || !dob) {
      showError("Something went wrong");
      return;
    }

    try {
      setLoading(true);

      const profilePictureUrl = await uploadProfilePhoto(
        authUser.uid,
        photo
      );

      const user = await userRepository.createUser({
        id: authUser.uid,

        displayName: name.trim(),
        age: Number(age),
        dateOfBirth: dob.toISOString(),
        bio: bio.trim(),

        interests,
        lookingFor,

        gender: gender!,
        occupation: occupation!,

        profilePictureUrl,
        profilePictureUrls: profilePictureUrl
          ? [profilePictureUrl]
          : [],

        email: authUser.email ?? "",
        phoneNumber: authUser.phoneNumber ?? "",

        accountStatus: "active",
        emailVerified: authUser.emailVerified,
        accountVerified: false,
        profileCompleted: false,

        hasPremium: false,

        // Ratings
        criteria1Rating: 0,
        criteria2Rating: 0,
        criteria3Rating: 0,
        criteria4Rating: 0,
        criteria5Rating: 0,
        criteria6Rating: 0,
        criteria7Rating: 0,
        criteria8Rating: 0,
        criteria9Rating: 0,
        criteria10Rating: 0,
        rating: 0,
        ratingsReceived: 0,

        // Rewards
        rewardCount: 0,

        // Free limited features
        maxRequestsPerDay: 5,
        requestsSentCount: 0,
        resetLimitsOn: Timestamp.fromDate(
          (() => {
            const tomorrow = new Date();
            tomorrow.setDate(tomorrow.getDate() + 1);
            tomorrow.setHours(0, 0, 0, 0);
            return tomorrow;
          })()
        ),
      });

      const grantReward = await rewardRepository.giveReferralPoints(referralId);

      setUser(user);
      router.replace("/home");
    } finally {
      setLoading(false);
    }
  }

  const totalSteps = 4;

  const progressPercent = Math.round((step / totalSteps) * 100);

  // Footer config per step (same enable rules the per-step footers used).
  const isValidAge =
    dob !== null && Number(age) >= 13 && Number(age) <= 100;

  const footerConfig =
    step === 1
      ? {
          buttonText: "Continue",
          disabled: !name.trim() || !bio.trim() || !isValidAge,
          onPress: () => handleStepChange(2),
        }
      : step === 2
        ? {
            buttonText: "Continue",
            disabled: !(interests.length > 0 && lookingFor.length > 0),
            onPress: () => handleStepChange(3),
          }
        : step === 3
          ? {
              buttonText: "Continue",
              disabled: !(gender !== undefined && occupation !== undefined),
              onPress: () => handleStepChange(4),
            }
          : {
              buttonText: "Create Account",
              disabled: !photo,
              onPress: () => handleStepChange(5),
            };

  return (
    <View style={{ flex: 1, backgroundColor: theme.background }}>
      <AppScreen showBackButton={true} loading={loading} scrollable={true} goBackPress={handleGoBack}>

        <VStack gap="sm" className="mb-0">
          <HStack className="items-center justify-between">
            <Text className="text-sm font-semibold text-foreground">
              Step {step} of {totalSteps}
            </Text>

            <Text className="text-sm font-semibold text-primary">
              {progressPercent}% complete
            </Text>
          </HStack>

          <View className="h-2 overflow-hidden rounded-full bg-muted">
            <View
              className="h-full rounded-full bg-primary"
              style={{ width: `${progressPercent}%` }}
            />
          </View>

          <Text className="text-xs text-muted-foreground">
            {[
              "Basic information",
              "Interests & preferences",
              "About your lifestyle",
              "Profile photo",
            ][step - 1]}
          </Text>
        </VStack>

        {step === 1 && (
          <Step1 name={name} setName={setName} age={age} setAge={setAge} dob={dob} setDob={setDob} bio={bio} setBio={setBio} />
        )}

        {step === 2 && (
          <Step2 interests={interests} setInterests={setInterests} lookingFor={lookingFor} setLookingFor={setLookingFor} />
        )}

        {step === 3 && (
          <Step3 gender={gender} setGender={setGender} occupation={occupation} setOccupation={setOccupation} referralId={referralId} setReferralId={setReferralId} />
        )}

        {step === 4 && (
          <Step4 photo={photo} setPhoto={setPhoto} />
        )}
        {/*
      <View>
        <Button
          loading={loading}
          onPress={handleLogout}
          variant="ghost"
          className="mt-2"
        >
          Back
        </Button>
      </View> */}
      </AppScreen>

      {/* Fixed footer: always above the keyboard, lifted by useFooterKeyboardPadding. */}
      <View
        className="px-6"
        style={{
          paddingBottom: footerKeyboardPadding,
          backgroundColor: theme.background,
        }}
      >
        <OnboardingFooter
          onPress={footerConfig.onPress}
          disabled={loading || footerConfig.disabled}
          buttonText={footerConfig.buttonText}
        />
      </View>
    </View>
  );
}