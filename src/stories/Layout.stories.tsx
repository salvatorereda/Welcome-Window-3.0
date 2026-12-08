import type { Meta, StoryObj } from "@storybook/react";
import { fn } from "@storybook/test";
import { HeaderCta, HeaderMain, Sidebar } from "../WelcomeHome";

const meta = { title: "Layout" } satisfies Meta;
export default meta;

export const SidebarNav: StoryObj<typeof Sidebar> = {
  name: "Sidebar",
  render: (args) => <Sidebar {...args} />,
  args: { active: "recent", onSelect: fn() },
  argTypes: {
    active: {
      control: "select",
      options: ["recent", "projects", "templates", "whats-new", "feedback", "preferences", "licensing"],
    },
  },
};

export const Header: StoryObj<typeof HeaderMain> = {
  name: "Header bar",
  render: (args) => (
    <div className="max-w-[1078px]">
      <HeaderMain {...args} />
    </div>
  ),
  args: { onHome: fn() },
};

export const Actions: StoryObj = {
  name: "Create / Open / Learn",
  render: () => <HeaderCta />,
};
