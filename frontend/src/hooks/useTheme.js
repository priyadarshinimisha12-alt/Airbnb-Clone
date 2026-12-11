import { useContext } from "react";
import { ThemeContext } from "../context/themeStore";

export const useTheme = () => useContext(ThemeContext);
