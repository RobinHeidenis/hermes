import { Avatar, HoverCard } from "@mantine/core";
import { UserCard } from "~/components/user/UserCard";

export const UserAvatar = ({
  name,
  image,
}: {
  name: string;
  image: string | null;
}) => (
  <HoverCard withArrow position={"bottom-start"}>
    <HoverCard.Target>
      <Avatar src={image} name={name} size={"sm"} className={"mr-2"} />
    </HoverCard.Target>
    <HoverCard.Dropdown>
      <UserCard name={name} image={image} />
    </HoverCard.Dropdown>
  </HoverCard>
);
