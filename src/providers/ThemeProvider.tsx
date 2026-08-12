import {
    createContext,
    PropsWithChildren,
    useContext,
} from "react";
import { lightTheme, Theme } from "../util/theme";

const ThemeContext = createContext<Theme>(lightTheme);


export function ThemeProvider({
    children,
}: PropsWithChildren) {
    return (
        <ThemeContext.Provider value={lightTheme}>
            {children}
        </ThemeContext.Provider>
    );
}

export function useTheme() {
    return useContext(ThemeContext);
}