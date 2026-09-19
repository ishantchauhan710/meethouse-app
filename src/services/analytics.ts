// import {
//     getAnalytics,
//     logEvent,
//     setUserId,
// } from "@react-native-firebase/analytics";

// const analytics = getAnalytics();

// export const Analytics = {
//     logEvent: async (
//         name: string,
//         params?: Record<string, any>
//     ) => {
//         try {
//             await logEvent(analytics, name, params);
//         } catch (error) {
//             console.log("Analytics error:", error);
//         }
//     },

//     setUserId: async (uid: string) => {
//         try {
//             await setUserId(analytics, uid);
//         } catch (error) {
//             console.log("Analytics user ID error:", error);
//         }
//     },
// };