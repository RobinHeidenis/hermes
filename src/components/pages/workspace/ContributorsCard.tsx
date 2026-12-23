import { Card, Text } from "@mantine/core";
import { UserAvatarGroup } from "~/components/pages/workspace/UserAvatarGroup";
import type { Workspace } from "~/lib/types";

export const ContributorsCard = ({
  contributors,
}: {
  contributors: Workspace["users"]["contributors"];
}) => (
  <Card className={"ml-3 flex flex-row items-center justify-center"}>
    <Text className={"mr-2"}>Contributors:</Text>
    <UserAvatarGroup users={contributors} />
  </Card>
);
