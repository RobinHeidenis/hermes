import { Avatar, AvatarGroup, HoverCard, Text } from "@mantine/core";
import { UserAvatar } from "~/components/pages/workspace/UserAvatar";

const MAX_VISIBLE = 3;

export const UserAvatarGroup = ({
  users,
}: {
  users: { id: string; name: string; image: string | null }[];
}) => {
  const hiddenUsers = users.slice(MAX_VISIBLE);

  return (
    <AvatarGroup>
      {users.slice(0, MAX_VISIBLE).map((user) => (
        <UserAvatar name={user.name} image={user.image} key={user.id} />
      ))}
      {hiddenUsers.length > 0 && (
        <HoverCard withArrow position={"bottom-start"}>
          <HoverCard.Target>
            <Avatar size={"sm"}>+{hiddenUsers.length}</Avatar>
          </HoverCard.Target>
          <HoverCard.Dropdown>
            {hiddenUsers.map((user) => (
              <div className={"flex pl-2"} key={user.id}>
                <Avatar src={user.image} name={user.name} size={"sm"} />
                <Text className={"ml-2"}>{user.name}</Text>
              </div>
            ))}
          </HoverCard.Dropdown>
        </HoverCard>
      )}
    </AvatarGroup>
  );
};
