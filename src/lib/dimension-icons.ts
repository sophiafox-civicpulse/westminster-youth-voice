import { BookOpen, DoorOpen, Handshake, Megaphone, Users, type LucideIcon } from "lucide-react";
import type { DimensionId } from "@/data/dimensions";

/** One monoline icon per dimension. Render with strokeWidth={ICON_STROKE}. */
export const dimensionIcons: Record<DimensionId, LucideIcon> = {
  "political-knowledge": BookOpen,
  participation: Users,
  efficacy: Megaphone,
  "institutional-trust": Handshake,
  "access-to-opportunity": DoorOpen,
};
