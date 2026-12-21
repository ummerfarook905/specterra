import {
  BadgeCheck,
  Building2,
  Droplets,
  Factory,
  FlaskConical,
  Headset,
  Leaf,
  Recycle,
  Settings,
  ShieldCheck,
  SlidersHorizontal,
  Sprout,
} from "lucide-react";

// Icons an admin can choose for a feature card. The key is what the backend
// stores, so renaming one breaks the cards that already use it.
export const aboutIcons = {
  SlidersHorizontal,
  Sprout,
  BadgeCheck,
  Headset,
  Leaf,
  Droplets,
  Recycle,
  FlaskConical,
  Factory,
  Building2,
  Settings,
  ShieldCheck,
};

export const getAboutIcon = (name) => aboutIcons[name] || BadgeCheck;
