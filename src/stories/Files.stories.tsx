import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { fn } from "@storybook/test";
import { Card, FileList, MY_FILES, PROJECTS, RECENT, SHARED_CARDS, SHARED_WITH_ME, folderFiles } from "../WelcomeHome";

const meta = { title: "Files" } satisfies Meta;
export default meta;

export const TileCard: StoryObj<typeof Card> = {
  name: "Tile card",
  render: (args) => <Card {...args} />,
  args: { card: RECENT[0], selected: false, onToggle: fn() },
};

export const TileCardSelected: StoryObj<typeof Card> = {
  name: "Tile card — selected",
  render: (args) => <Card {...args} />,
  args: { card: RECENT[1], selected: true, onToggle: fn() },
};

function TileRow({ cards }: { cards: typeof RECENT }) {
  const [sel, setSel] = useState<string[]>([]);
  return (
    <div className="flex flex-wrap gap-4">
      {cards.map((c) => (
        <Card
          key={c.id}
          card={c}
          selected={sel.includes(c.id)}
          onToggle={() => setSel((s) => (s.includes(c.id) ? s.filter((x) => x !== c.id) : [...s, c.id]))}
        />
      ))}
    </div>
  );
}

export const RecentTiles: StoryObj = { name: "Recent tiles", render: () => <TileRow cards={RECENT} /> };
export const SharedTiles: StoryObj = { name: "Shared tiles", render: () => <TileRow cards={SHARED_CARDS} /> };

export const MyFilesList: StoryObj = {
  name: "List — my files",
  render: () => (
    <div className="max-w-[1078px]">
      <FileList items={MY_FILES} />
    </div>
  ),
};

export const SharedList: StoryObj = {
  name: "List — shared with me",
  render: () => (
    <div className="max-w-[1078px]">
      <FileList items={SHARED_WITH_ME} />
    </div>
  ),
};

export const FolderList: StoryObj = {
  name: "List — project folder",
  render: () => (
    <div className="max-w-[1078px]">
      <FileList items={folderFiles(PROJECTS[1])} middle="Modified By" />
    </div>
  ),
};
