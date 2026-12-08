import type { Meta, StoryObj } from "@storybook/react";
import { TrimbleAssistant } from "../WelcomeHome";

const meta = {
  title: "Assistant/Lets Get Building",
  component: TrimbleAssistant,
  decorators: [(Story) => <div className="max-w-[1078px]"><Story /></div>],
} satisfies Meta<typeof TrimbleAssistant>;
export default meta;

export const Default: StoryObj<typeof meta> = {};
