import { useTranslations } from "next-intl";
import { rentPeriodLabelKey } from "@/lib/rent-period";

interface RentPeriodSuffixProps {
  type: string;
  rentPeriod: string;
  className?: string;
}

/** "/ month" or "/ year" after a rental price; nothing for a sale. */
export function RentPeriodSuffix({
  type,
  rentPeriod,
  className = "text-sm font-normal text-gray-500",
}: RentPeriodSuffixProps) {
  const t = useTranslations();

  if (type !== "RENT") return null;

  return <span className={className}>/ {t(rentPeriodLabelKey(rentPeriod))}</span>;
}
