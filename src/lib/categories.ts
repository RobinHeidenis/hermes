import {
  ArmchairIcon,
  BriefcaseIcon,
  CandyIcon,
  CarIcon,
  CoinsIcon,
  HomeIcon,
  type LucideIcon,
  PawPrintIcon,
  StoreIcon,
  UtensilsIcon,
  WalletIcon,
} from "lucide-react";
import type { Category } from "~/schemas/expense";

export const categoryDisplay: Record<
  Category,
  { label: string; Icon: LucideIcon; color: string }
> = {
  groceries: { label: "Groceries", Icon: StoreIcon, color: "blue" },
  household: { label: "Household", Icon: HomeIcon, color: "green" },
  snacks: { label: "Snacks", Icon: CandyIcon, color: "orange" },
  leisure: { label: "Leisure", Icon: ArmchairIcon, color: "violet" },
  restaurant: { label: "Restaurant", Icon: UtensilsIcon, color: "pink" },
  fixed: { label: "Fixed costs", Icon: WalletIcon, color: "indigo" },
  transport: { label: "Transport & travel", Icon: CarIcon, color: "cyan" },
  professional: { label: "Professional", Icon: BriefcaseIcon, color: "teal" },
  pets: { label: "Pets", Icon: PawPrintIcon, color: "yellow" },
  other: { label: "Other", Icon: CoinsIcon, color: "red" },
};
