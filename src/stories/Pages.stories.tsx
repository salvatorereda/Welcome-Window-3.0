import type { Meta, StoryObj } from "@storybook/react";
import { WelcomeHome } from "../WelcomeHome";

const meta = {
  title: "Pages/Welcome Window",
  component: WelcomeHome,
  parameters: { layout: "fullscreen" },
  args: { footer: undefined },
} satisfies Meta<typeof WelcomeHome>;
export default meta;
type Story = StoryObj<typeof meta>;

export const HomeTiles: Story = { name: "Home — tiles", args: { initialRoute: { view: "recent", layout: "grid" } } };
export const HomeList: Story = { name: "Home — list", args: { initialRoute: { view: "recent", layout: "list" } } };
export const Projects: Story = { args: { initialRoute: { view: "projects", tab: "projects", project: null } } };
export const ProjectFolder: Story = {
  name: "Project folder",
  args: { initialRoute: { view: "projects", tab: "projects", project: "riverside-office" } },
};
export const SharedWithMe: Story = {
  name: "Shared With Me",
  args: { initialRoute: { view: "projects", tab: "shared", project: null } },
};
export const Templates: Story = { args: { initialRoute: { view: "templates" } } };
export const WhatsNew: Story = { name: "What's New", args: { initialRoute: { view: "whats-new" } } };
export const Phone: Story = {
  name: "Home — phone width",
  args: { initialRoute: { view: "recent", layout: "grid" } },
  parameters: { viewport: { defaultViewport: "phone" } },
};
