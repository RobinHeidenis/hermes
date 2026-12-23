import {
  Button,
  type ButtonProps,
  Card,
  type CardProps,
  NavLink,
  type NavLinkProps,
} from "@mantine/core";
import { createLink } from "@tanstack/react-router";
import type { ComponentPropsWithRef } from "react";

type AnchorProps<Props> = Props & Omit<ComponentPropsWithRef<"a">, keyof Props>;

const ButtonAnchor = (props: AnchorProps<ButtonProps>) => (
  <Button component={"a"} {...props} />
);

const CardAnchor = (props: AnchorProps<CardProps>) => (
  <Card component={"a"} {...props} />
);

const NavLinkAnchor = ({ className, ...props }: AnchorProps<NavLinkProps>) => (
  <NavLink
    component={"a"}
    active={(props as { "data-status"?: string })["data-status"] === "active"}
    className={`rounded-md hover:bg-(--mantine-color-default-hover) hover:data-[active=true]:bg-(--nl-hover) ${className ?? ""}`}
    {...props}
  />
);

export const ButtonLink = createLink(ButtonAnchor);
export const CardLink = createLink(CardAnchor);
export const MenuLink = createLink(NavLinkAnchor);
