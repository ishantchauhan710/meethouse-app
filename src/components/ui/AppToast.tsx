import { lightTheme } from "@/src/util/theme";
import { BaseToast, ErrorToast } from "react-native-toast-message";

export const toastConfig = {
  success: (props: any) => (
    <BaseToast
      {...props}
      style={{
        borderLeftWidth: 0,
        borderRadius: 280,
        marginHorizontal: 16,
        backgroundColor: lightTheme.success,
      }}
      contentContainerStyle={{
        paddingHorizontal: 16,
      }}
      text1Style={{
        color: lightTheme.primaryForeground,
        fontSize: 15,
        fontWeight: "600",
      }}
      text2Style={{
        color: lightTheme.primaryForeground,
        opacity: 0.9,
        fontSize: 13,
      }}
    />
  ),

  error: (props: any) => (
    <ErrorToast
      {...props}
      style={{
        borderLeftWidth: 0,
        borderRadius: 280,
        marginHorizontal: 16,
        backgroundColor: lightTheme.danger,
      }}
      contentContainerStyle={{
        paddingHorizontal: 16,
      }}
      text1Style={{
        color: lightTheme.primaryForeground,
        fontSize: 15,
        fontWeight: "600",
      }}
      text2Style={{
        color: lightTheme.primaryForeground,
        opacity: 0.9,
        fontSize: 13,
      }}
    />
  ),

  info: (props: any) => (
    <BaseToast
      {...props}
      style={{
        borderLeftWidth: 0,
        borderRadius: 280,
        marginHorizontal: 16,
        backgroundColor: lightTheme.primary,
      }}
      contentContainerStyle={{
        paddingHorizontal: 16,
      }}
      text1Style={{
        color: lightTheme.primaryForeground,
        fontSize: 15,
        fontWeight: "600",
      }}
      text2Style={{
        color: lightTheme.primaryForeground,
        opacity: 0.9,
        fontSize: 13,
      }}
    />
  ),
};