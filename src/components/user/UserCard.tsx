import { Avatar, Card, Text } from "@mantine/core";

export const UserCard = ({
  name,
  image,
}: {
  name: string;
  image: string | null;
}) => (
  <Card p={"xs"} className={"flex flex-row items-center"}>
    <Avatar src={image} name={name} className={"mr-3"} />
    <Text>{name}</Text>
  </Card>
);
