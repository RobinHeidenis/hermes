import { Card, Text, Title, Tooltip } from "@mantine/core";
import { TrendingDownIcon, TrendingUpIcon } from "lucide-react";
import { formatPrice } from "~/lib/format";

export const OverviewCard = ({
  thisMonth,
  previousMonth,
  label,
  money,
}: {
  thisMonth: number;
  previousMonth: number;
  label: string;
  money?: boolean;
}) => {
  const format = (value: number) => (money ? formatPrice(value) : value);
  const hasDecreased = thisMonth < previousMonth;
  const change =
    previousMonth === 0
      ? 100
      : Math.floor(
          (Math.abs(thisMonth - previousMonth) / Math.abs(previousMonth)) * 100,
        );
  const TrendIcon = hasDecreased ? TrendingDownIcon : TrendingUpIcon;

  return (
    <Card shadow={"lg"}>
      <Title order={6}>{label}</Title>
      <Title order={2}>{format(thisMonth)}</Title>
      {(thisMonth !== 0 || previousMonth !== 0) && (
        <Tooltip label={`Previous month: ${format(previousMonth)}`}>
          <Text
            className={"flex items-center gap-x-1"}
            c={hasDecreased ? "green" : "red"}
          >
            <TrendIcon className={"h-5 w-5"} />
            {change}%
          </Text>
        </Tooltip>
      )}
    </Card>
  );
};
