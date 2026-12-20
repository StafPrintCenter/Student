import type { ImageSourcePropType } from "react-native";

const covers: Record<string, ImageSourcePropType> = {
  "tr-graphic-01": require("../assets/cover-design.jpg"),
  "tr-print-02": require("../assets/cover-print.jpg"),
  "tr-motion-03": require("../assets/cover-motion.jpg"),
  "tr-branding-04": require("../assets/cover-branding.jpg"),
};

export const coverFor = (trainingUuid: string): ImageSourcePropType =>
  covers[trainingUuid] ?? require("../assets/cover-design.jpg");
