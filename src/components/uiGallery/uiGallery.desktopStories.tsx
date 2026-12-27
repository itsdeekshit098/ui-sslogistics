"use client";

import { useState } from "react";
import { Badge } from "@ui/components/badge";
import { Button } from "@ui/components/button";
import { CheckboxGroup } from "@ui/components/checkbox";
import { FormField } from "@ui/components/formField";
import { IconBox as ToneIconBox } from "@ui/components/iconBox";
import { Input } from "@ui/components/input";
import { CopyButton } from "@ui/components/copyButton";
import { NameLink, TwoLine } from "@ui/components/twoLine";
import { FactList, FactRow, FigureBar, FigureBox, RecordBox } from "@ui/patterns/recordParts";
import { ListBar, ListCard as ListCardPart, ListFoot, ListSearch } from "@ui/patterns/listCard";
import { RowEnd, RowMenu } from "@ui/patterns/rowMenu";
import { ErrorState } from "@ui/patterns/errorState";
import { FormNotice } from "@ui/patterns/formNotice";
import { FilterDrawer } from "@ui/patterns/filterDrawer";
import { FilterChips } from "@ui/mobile/filterChips";
import { desktop, desktopType } from "@ui/tokens/tokens";
import { MODULE_ICON } from "@/lib/moduleIcons";
import { labelFromCode } from "@/lib/format";
import { STATUS_LABELS, statusLabel, type StatusKind } from "@/lib/statusLabels";
import type { Story } from "./uiGallery.types";
import { Column, Corner, FieldColumn, IconBox, LabelRow, Labels, Name, Step, Swatch, Tiles } from "./uiGallery.desktopStories.styled";

const FILLS: readonly [string, string, string?][] = [
  ["Table heading", desktop.tableHead, "var(--muted-foreground)"],
  ["Pop-up foot", desktop.foot],
  ["Picked", desktop.selected, desktop.selectedForeground],
  ["Quiet label", desktop.neutral, desktop.neutralForeground],
  ["Field", desktop.field],
  ["Saving", desktop.locked, "var(--muted-foreground)"],
  ["Count", desktop.count, desktop.countForeground],
];

const CORNERS: readonly [string, string][] = [
  ["Tick box 4px", desktop.radiusTick],
  ["Button, field, chip 6px", desktop.radiusControl],
  ["Small box 8px", desktop.radiusBox],
  ["Card, pop-up 10px", desktop.radiusCard],
];

const STEPS: readonly [string, keyof typeof desktopType, string][] = [
  ["Page title 26", "title", "Trips"],
  ["Figure 24", "stat", "₹3,50,250"],
  ["Pop-up title 20", "dialog", "Record a payment"],
  ["Card title 16", "section", "Papers"],
  ["Text 14", "body", "Warangal → Hyderabad, 2 days"],
  ["Button or field name 14", "strong", "Save changes"],
  ["Small text 13", "small", "Ends 31 Dec 2026"],
  ["Label 13", "smallStrong", "Ending soon"],
];

const desktopTokens: Story = {
  id: "desktop-look",
  name: "Desktop look",
  group: "Foundations",
  description:
    "Colours, corners and type sizes for screens from 768px. They live in src/ui/tokens, so one change there reaches every desktop screen.",
  controls: {},
  wide: true,
  Preview: () => (
    <Column>
      <Tiles>
        {FILLS.map(([name, background, text]) => (
          <Swatch key={name} $background={background} $color={text}>
            {name}
          </Swatch>
        ))}
      </Tiles>
      <Tiles>
        {CORNERS.map(([name, corner]) => (
          <Corner key={name} $radius={corner}>
            {name}
          </Corner>
        ))}
      </Tiles>
      {STEPS.map(([name, step, sample]) => (
        <LabelRow key={name}>
          <Name>{name}</Name>
          <Step $step={desktopType[step]}>{sample}</Step>
        </LabelRow>
      ))}
    </Column>
  ),
  code: () =>
    `import { desktop, desktopType } from "@ui/tokens/tokens";\nimport { desktopText, onDesktop } from "@ui/styles/mixins";\n\n\${onDesktop(css\`\n  border-radius: \${desktop.radiusCard};\n  \${desktopText(desktopType.section)}\n\`)}`,
};

const KIND_NAME: Record<StatusKind, string> = {
  trip: "Trips",
  vehicle: "Vehicles",
  paper: "Papers",
  emi: "EMIs",
  loan: "Loans",
  funding: "Private loans",
  salary: "Salaries",
  repair: "Repairs",
  warranty: "Warranty",
  person: "People",
};

function LabelsOf<K extends StatusKind>({ kind, phone }: { kind: K; phone?: boolean }) {
  return (
    <Labels>
      {(Object.keys(STATUS_LABELS[kind]) as (keyof (typeof STATUS_LABELS)[K])[]).map((state) => {
        const look = statusLabel(kind, state, { phone });
        return (
          <Badge key={String(state)} variant={look.variant}>
            {look.label}
          </Badge>
        );
      })}
    </Labels>
  );
}

const statusLabels: Story = {
  id: "status-labels",
  name: "Status labels",
  group: "Foundations",
  description:
    "Every status word and its colour, from one list (src/lib/statusLabels.ts). The middle column is the desktop; the last is what the phone says. Both are drawn here in the desktop shape.",
  controls: {},
  wide: true,
  Preview: () => (
    <Column>
      <LabelRow>
        <Name>What</Name>
        <Name>Desktop</Name>
        <Name>Phone</Name>
      </LabelRow>
      {(Object.keys(STATUS_LABELS) as StatusKind[]).map((kind) => (
        <LabelRow key={kind}>
          <Name>{KIND_NAME[kind]}</Name>
          <LabelsOf kind={kind} />
          <LabelsOf kind={kind} phone />
        </LabelRow>
      ))}
    </Column>
  ),
  code: () =>
    `import { statusLabel } from "@/lib/statusLabels";\n\nconst { label, variant } = statusLabel("repair", "fixed");\n<Badge variant={variant}>{label}</Badge>\n\n// what a phone shows\nstatusLabel("paper", "ended", { phone: true });`,
};

const moduleIcons: Story = {
  id: "module-icons",
  name: "Module icons",
  group: "Foundations",
  description: "One icon for each part of the app, read by the menu, the phone's bars, Search and Add (src/lib/moduleIcons.ts).",
  controls: {},
  wide: true,
  Preview: () => (
    <Tiles>
      {Object.entries(MODULE_ICON).map(([name, Icon]) => (
        <IconBox key={name}>
          <Icon size={18} />
          {labelFromCode(name.replace(/([A-Z])/g, "_$1").toUpperCase())}
        </IconBox>
      ))}
    </Tiles>
  ),
  code: () => `import { MODULE_ICON } from "@/lib/moduleIcons";\n\nconst Icon = MODULE_ICON.trips;\n<Icon size={18} />`,
};

const SKILLS = ["Engine", "Clutch and gearbox", "Brakes", "Electrical", "Tyres", "Body work"];

const pickMany: Story = {
  id: "pick-many",
  name: "Pick many",
  group: "Inputs",
  description:
    "Equal boxes in a grid, each with a tick box. The whole box can be clicked and nothing moves when one is ticked. For a filter above a list use Filter chips.",
  controls: {
    error: { type: "boolean", default: false },
    disabled: { type: "boolean", default: false },
  },
  Preview: function Preview({ args }) {
    const [picked, setPicked] = useState<string[]>(["Engine", "Brakes"]);
    return (
      <FieldColumn>
        <CheckboxGroup
          variant="boxes"
          label="What can they fix?"
          showLabel
          value={picked}
          onValueChange={setPicked}
          disabled={Boolean(args.disabled)}
          error={args.error ? "Pick at least one" : undefined}
          items={SKILLS.map((s) => ({ value: s, label: s }))}
        />
      </FieldColumn>
    );
  },
  code: () =>
    `<CheckboxGroup\n  variant="boxes"\n  label="What can they fix?"\n  showLabel\n  value={picked}\n  onValueChange={setPicked}\n  items={skills}\n/>`,
};

const filterRow: Story = {
  id: "filter-row",
  name: "Filter row",
  group: "Pickers",
  description: "One row of filters above a list, each with a lighter count. The phone draws the same part as round chips that scroll sideways.",
  controls: { disabled: { type: "boolean", default: false } },
  Preview: function Preview({ args }) {
    const [value, setValue] = useState("all");
    return (
      <FilterChips
        label="Show"
        value={value}
        onChange={setValue}
        disabled={Boolean(args.disabled)}
        items={[
          { key: "all", label: "All", count: 48 },
          { key: "active", label: "Active", count: 41 },
          { key: "maintenance", label: "Maintenance", count: 3 },
          { key: "idle", label: "Idle", count: 4 },
        ]}
      />
    );
  },
  code: () => `<FilterChips label="Show" value={value} onChange={setValue} items={[{ key: "all", label: "All", count: 48 }, …]} />`,
};

const filters: Story = {
  id: "filter-drawer",
  name: "Filters",
  group: "Overlays",
  description: "The rest of a list's filters: a pop-up in the middle of the page from 768px, a bottom sheet on a phone. Nothing changes until Show results.",
  controls: { clear: { type: "boolean", default: true } },
  Preview: function Preview({ args }) {
    const [open, setOpen] = useState(false);
    const close = () => setOpen(false);
    return (
      <>
        <Button variant="outline" onClick={() => setOpen(true)}>
          More filters
        </Button>
        <FilterDrawer open={open} onClose={close} onApply={close} onClear={args.clear ? close : undefined}>
          <FormField label="Vehicle" htmlFor="gallery-filter-vehicle">
            <Input id="gallery-filter-vehicle" />
          </FormField>
          <FormField label="Driver" htmlFor="gallery-filter-driver">
            <Input id="gallery-filter-driver" />
          </FormField>
          <FormField label="Customer" htmlFor="gallery-filter-customer">
            <Input id="gallery-filter-customer" />
          </FormField>
        </FilterDrawer>
      </>
    );
  },
  code: () => `<FilterDrawer open={open} onClose={close} onApply={apply} onClear={clear}>\n  <FormField label="Vehicle">…</FormField>\n</FilterDrawer>`,
};

const errorState: Story = {
  id: "error-state",
  name: "ErrorState",
  group: "Data display",
  description: "A list or page that could not load: what happened, and one button to try again.",
  controls: { retrying: { type: "boolean", default: false } },
  wide: true,
  Preview: ({ args }) => (
    <ErrorState
      title="The list did not load"
      description="Your data is safe. Check the internet and try again."
      onRetry={() => {}}
      retrying={Boolean(args.retrying)}
    />
  ),
  code: () =>
    `<ErrorState\n  title="The list did not load"\n  description="Your data is safe. Check the internet and try again."\n  onRetry={reload}\n/>`,
};

const formNotice: Story = {
  id: "form-notice",
  name: "FormNotice",
  group: "Feedback",
  description: "At the foot of a form that could not be saved: how many things to fix, or a failed save with Try again.",
  controls: { retrying: { type: "boolean", default: false } },
  wide: true,
  Preview: ({ args }) => (
    <Column>
      <FormNotice problems={2} />
      <FormNotice offline onRetry={() => {}} retrying={Boolean(args.retrying)} />
      <FormNotice error="This driver is not active." />
    </Column>
  ),
  code: () => `<FormNotice\n  problems={Object.keys(fieldErrors).length}\n  offline={result.status === null}\n  error={submitError}\n  onRetry={save}\n  retrying={saving}\n/>`,
};

const iconBox: Story = {
  id: "icon-box",
  name: "IconBox",
  group: "Data display",
  description: "A small coloured box with an icon at the start of a line. The words beside it say the same thing.",
  controls: {},
  Preview: () => (
    <LabelRow>
      {(["danger", "warning", "info", "success", "neutral"] as const).map((tone) => {
        const Icon = MODULE_ICON.trips;
        return (
          <ToneIconBox key={tone} tone={tone}>
            <Icon />
          </ToneIconBox>
        );
      })}
    </LabelRow>
  ),
  code: () => `<IconBox tone="danger">\n  <FileIcon />\n</IconBox>`,
};

const listCard: Story = {
  id: "list-card",
  name: "ListCard",
  group: "Data display",
  description: "One card for a desktop list: chips or tabs with the search and buttons on top, the table edge to edge, a quiet line at the foot. ListPager shows the page buttons only when there is more than one page.",
  controls: {},
  wide: true,
  Preview: () => (
    <ListCardPart>
      <ListBar
        tools={
          <ListSearch>
            <Input type="search" aria-label="Search drivers" placeholder="Driver name" />
          </ListSearch>
        }
      >
        <FilterChips label="Drivers" items={[{ key: "all", label: "All", count: 12 }, { key: "active", label: "Active", count: 9 }]} value="all" onChange={() => {}} />
      </ListBar>
      <ListFoot>Drivers who are not active come last.</ListFoot>
    </ListCardPart>
  ),
  code: () => `<ListCard>\n  <ListBar tools={<ListSearch>…</ListSearch>}>\n    <FilterChips … />\n  </ListBar>\n  <ListTable … />\n  <ListFoot>…</ListFoot>\n  <ListPager total={total}><Pagination … /></ListPager>\n</ListCard>`,
};

const twoLine: Story = {
  id: "two-line",
  name: "TwoLine",
  group: "Data display",
  description: "A table cell of two lines: the fact, and a quiet or coloured note under it. NameLink is the underlined name that opens the record.",
  controls: {},
  Preview: () => (
    <LabelRow>
      <TwoLine top={<NameLink onClick={() => {}}>Anitha Rao</NameLink>} sub="9848012345" />
      <TwoLine top="12 – 14 Dec" sub="Ended 10 days ago" subTone="danger" />
      <TwoLine align="right" strong top="₹32,000" sub="of ₹42,000" />
    </LabelRow>
  ),
  code: () => `<TwoLine\n  top={<NameLink onClick={open}>Anitha Rao</NameLink>}\n  sub="9848012345"\n/>`,
};

const copyButton: Story = {
  id: "copy-button",
  name: "CopyButton",
  group: "Actions",
  description: "Copies a phone number or an account number, and says so for two seconds.",
  controls: { showLabel: { type: "boolean", default: false } },
  Preview: ({ args }) => <CopyButton value="9848012345" label="Copy number" showLabel={Boolean(args.showLabel)} />,
  code: () => `<CopyButton value={phone} label="Copy number" />`,
};

const rowMenu: Story = {
  id: "row-menu",
  name: "RowMenu",
  group: "Actions",
  description: "The ⋯ at the end of a desktop row. RowEnd keeps it in line with the row's main button.",
  controls: {},
  Preview: () => (
    <RowEnd>
      <Button variant="outline">Renew</Button>
      <RowMenu name="TS 09 UB 4521" items={[{ key: "edit", label: "Edit details", onSelect: () => {} }, { key: "delete", label: "Delete vehicle", tone: "danger", onSelect: () => {} }]} />
    </RowEnd>
  ),
  code: () => `<RowEnd>\n  <Button variant="outline">Renew</Button>\n  <RowMenu name={plate} items={[…]} />\n</RowEnd>`,
};

const recordParts: Story = {
  id: "record-parts",
  name: "RecordParts",
  group: "Data display",
  description: "The parts of a record's side panel and of a form's foot: facts with an icon, sums in a grey box, figures in a row, and one record in a bordered box.",
  controls: {},
  wide: true,
  Preview: () => {
    const Icon = MODULE_ICON.trips;
    return (
      <Column>
        <RecordBox title="Anitha Rao · Kukatpally → Tirupati" sub="12 – 14 Dec · TS 09 UB 4521" action={<Button variant="outline" size="sm">Change</Button>} />
        <FactList>
          <FactRow icon={<Icon />} title="Anitha Rao" sub="9848012345" action={<CopyButton value="9848012345" label="Copy number" />} />
        </FactList>
        <FigureBox lines={[{ label: "Price agreed", value: "₹42,000" }, { label: "Still to collect", value: "₹32,000", tone: "danger" }]} />
        <FigureBar items={[{ label: "Received", value: "₹42,000" }, { label: "Costs", value: "₹24,400" }, { label: "Profit", value: "₹17,600", tone: "success" }]} />
      </Column>
    );
  },
  code: () => `<FigureBox lines={[\n  { label: "Price agreed", value: "₹42,000" },\n  { label: "Still to collect", value: "₹32,000", tone: "danger" },\n]} />`,
};

/** The parts and lists the desktop design added. */
export const FOUNDATION_STORIES: Story[] = [desktopTokens, statusLabels, moduleIcons];
export const DESKTOP_STORIES: Story[] = [pickMany, filterRow, filters, errorState, formNotice, iconBox, listCard, twoLine, copyButton, rowMenu, recordParts];
