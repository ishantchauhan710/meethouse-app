import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { BackHandler, View } from "react-native";
import Step1 from "../components/create-profile/Step1";
import Step2 from "../components/create-profile/Step2";
import Step3 from "../components/create-profile/Step3";
import Step4 from "../components/create-profile/Step4";
import AppScreen from "../components/ui/AppScreen";
import Button from "../components/ui/Button";
import Text from "../components/ui/Text";
import { Gender, Interest, LookingFor, Occupation } from "../constants/data";
import { useAuth } from "../hooks/useAuth";
import { useAuthAction } from "../hooks/useAuthAction";
import { showError } from "../lib/toast";
import { logout } from "../repository/auth";
import { createUser } from "../repository/user";
import { uploadProfilePhoto } from "../services/storage";

export default function CreateProfileScreen() {
  const { user } = useAuth();

  const { loading: loadingApp, run } = useAuthAction(
    "unauthenticated",
    "/login"
  );

  async function handleLogout() {
    await run(async () => {
      await logout();
      console.log("Logged out!");
    });
  }


  const [step, setStep] = useState(1);

  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [bio, setBio] = useState("");
  const [interests, setInterests] = useState<Interest[]>([]);
  const [lookingFor, setLookingFor] = useState<LookingFor[]>([]);
  const [gender, setGender] = useState<Gender | undefined>(undefined);
  const [occupation, setOccupation] = useState<Occupation | undefined>(undefined);
  const [photo, setPhoto] = useState<string | undefined>(undefined);

  const [loading, setLoading] = useState(false);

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

  const TOTAL_STEPS = 4;

  function handleStepChange(nextStep: number) {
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
    if (!user || !photo) {
      showError("Something went wrong");
      return;
    }

    try {
      setLoading(true);

      await run(async () => {
        const profilePictureUrl = await uploadProfilePhoto(
          user.uid,
          photo
        );

        await createUser({
          id: user.uid,
          displayName: name.trim(),
          age: Number(age),
          bio: bio.trim(),
          interests,
          lookingFor,
          gender: gender!,
          occupation: occupation!,
          profilePictureUrl,
          email: user.email ?? "",
          phoneNumber: user.phoneNumber ?? undefined,
          online: true,
          accountStatus: "active",
          emailVerified: user.emailVerified,
          profileCompleted: true,
        });

        router.replace("/home");
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <AppScreen scrollable loading={loading || loadingApp}>

      <View className="mb-8 gap-2">
        <View className="flex-row items-center justify-between">
          <Text className="text-sm font-medium text-muted-foreground">
            Step {step} of {TOTAL_STEPS}
          </Text>

          {/* <Text className="text-sm font-medium text-primary">
                        {Math.round((step / TOTAL_STEPS) * 100)}%
                    </Text> */}
        </View>

        <View className="h-1.5 overflow-hidden rounded-full bg-muted">
          <View
            className="h-full rounded-full bg-primary"
            style={{
              width: `${(step / TOTAL_STEPS) * 100}%`,
            }}
          />
        </View>
      </View>

      {step === 1 && (
        <Step1 name={name} setName={setName} age={age} setAge={setAge} bio={bio} setBio={setBio} onSuccess={() => handleStepChange(2)} />
      )}

      {step === 2 && (
        <Step2 interests={interests} setInterests={setInterests} lookingFor={lookingFor} setLookingFor={setLookingFor} onSuccess={() => handleStepChange(3)} />
      )}

      {step === 3 && (
        <Step3 gender={gender} setGender={setGender} occupation={occupation} setOccupation={setOccupation} onSuccess={() => handleStepChange(4)} />
      )}

      {step === 4 && (
        <Step4 photo={photo} setPhoto={setPhoto} onSuccess={() => handleStepChange(5)} />
      )}
      <View>
        <Button
          loading={loading}
          onPress={handleLogout}
          variant="ghost"
          className="mt-2"
        >
          Logout
        </Button>
      </View>
    </AppScreen>
  );
}