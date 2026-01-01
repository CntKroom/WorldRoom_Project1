/**
 * Hook to get creator level progression
 */

import { useMemo } from "react";
import { calculateCreatorProgression, type CreatorProgression } from "@/lib/creatorLevels";

export function useCreatorLevel(totalCoinsReceived: number): CreatorProgression {
  return useMemo(() => {
    return calculateCreatorProgression(totalCoinsReceived);
  }, [totalCoinsReceived]);
}

export default useCreatorLevel;
