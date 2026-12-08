import type { Preview } from "@storybook/react";
import "../src/index.css";

const FONT = '"SF Pro Text", "SF Pro", -apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif';

const preview: Preview = {
  parameters: {
    layout: "padded",
    backgrounds: {
      default: "white",
      values: [
        { name: "white", value: "#ffffff" },
        { name: "panel", value: "#f1f1f6" },
      ],
    },
    viewport: {
      viewports: {
        phone: { name: "Phone 375", styles: { width: "375px", height: "812px" } },
        tablet: { name: "Tablet 768", styles: { width: "768px", height: "1024px" } },
        desktop: { name: "Desktop 1280", styles: { width: "1280px", height: "900px" } },
      },
    },
    options: {
      storySort: { order: ["Introduction", "Pages", "Layout", "Assistant", "Files", "Overlays"] },
    },
  },
  decorators: [
    (Story) => (
      <div className="text-[#363545] antialiased" style={{ fontFamily: FONT }}>
        <Story />
      </div>
    ),
  ],
};
export default preview;
