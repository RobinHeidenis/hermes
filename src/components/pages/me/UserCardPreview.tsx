import { Avatar, AvatarGroup, Card, Popover, Title } from "@mantine/core";
import { UserCard } from "~/components/user/UserCard";

export const UserCardPreview = ({
  name,
  image,
}: {
  name: string;
  image: string | null;
}) => (
  <Card className={"mt-2"}>
    <Title order={5}>Collaborators in this list</Title>
    <AvatarGroup className={"mt-1"}>
      <Popover opened withArrow position={"bottom-start"} zIndex={10}>
        <Popover.Target>
          <Avatar src={image} name={name} />
        </Popover.Target>
        <Popover.Dropdown>
          <UserCard name={name} image={image} />
        </Popover.Dropdown>
      </Popover>
      <Avatar>RH</Avatar>
      <Avatar>CV</Avatar>
      <Avatar>SH</Avatar>
      <Avatar>+5</Avatar>
    </AvatarGroup>
  </Card>
);
