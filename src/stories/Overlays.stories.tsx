import { useRef } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { expect, fn, userEvent, within } from "@storybook/test";
import { CommentsPanel, OverflowButton, ProfileMenu, SEED_COMMENTS, ThreadComment } from "../WelcomeHome";

const meta = { title: "Overlays" } satisfies Meta;
export default meta;

function PanelHost({ onClose }: { onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  return <CommentsPanel onClose={onClose} panelRef={ref} />;
}

export const Comments: StoryObj<{ onClose: () => void }> = {
  name: "Comments thread",
  render: (args) => <PanelHost {...args} />,
  args: { onClose: fn() },
  parameters: { layout: "fullscreen", backgrounds: { default: "white" } },
  decorators: [(Story) => <div style={{ minHeight: 960 }}><Story /></div>],
};

export const OneComment: StoryObj = {
  name: "Comment row",
  render: () => (
    <ul className="w-[320px] bg-[#f1f1f6] p-3">
      <ThreadComment c={SEED_COMMENTS[2]} />
    </ul>
  ),
};

export const Profile: StoryObj = {
  name: "Profile card",
  render: () => (
    <div className="flex justify-end pr-4" style={{ minHeight: 340 }}>
      <ProfileMenu />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Account" }));
    await expect(canvas.getByRole("dialog", { name: "Account" })).toBeVisible();
  },
};

export const FileActions: StoryObj = {
  name: "⋮ file actions menu",
  render: () => (
    <div className="flex justify-center pt-4" style={{ minHeight: 280 }}>
      <OverflowButton label="File Name" />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "More actions for File Name" }));
    const menu = within(canvasElement.ownerDocument.body).getByRole("menu");
    await expect(within(menu).getAllByRole("menuitem")).toHaveLength(6);
  },
};
