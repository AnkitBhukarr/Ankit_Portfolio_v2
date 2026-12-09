import { createContext, useContext } from "react";

// True once the intro loader has finished (or was skipped), so the hero
// knows when to start assembling.
export const IntroContext = createContext(true);
export const useIntroDone = () => useContext(IntroContext);
