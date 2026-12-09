"use client";

import { useState } from "react";
import { Button } from "@ui/components/button";
import {
  BellIcon,
  BusIcon,
  CalendarIcon,
  FuelIcon,
  HandCoinsIcon,
  HomeIcon,
  LandmarkIcon,
  MenuIcon,
  PlusIcon,
  ReceiptIcon,
  RouteIcon,
  TruckIcon,
  UserIcon,
  UsersIcon,
  WalletIcon,
  WrenchIcon,
  AlertTriangleIcon,
  FileTextIcon,
} from "@ui/icons";
import { Badge } from "@ui/components/badge";
import { FormCard } from "@ui/components/formCard";
import { DateTile } from "@ui/mobile/dateTile";
import { FactList } from "@ui/mobile/factList";
import { FactTile, FactTiles } from "@ui/mobile/factTiles";
import { FilterChips } from "@ui/mobile/filterChips";
import { NoticeCard } from "@ui/mobile/noticeCard";
import { RecordHero } from "@ui/mobile/recordHero";
import { ActionBar } from "@ui/mobile/actionBar";
import { BottomBar } from "@ui/mobile/bottomBar";
import { HeroBrand, HeroHeader, HeroOverlap } from "@ui/mobile/heroHeader";
import { IconTile } from "@ui/mobile/iconTile";
import { ListRow } from "@ui/mobile/listRow";
import { PhoneSearch } from "@ui/mobile/phoneSearch";
import { Input } from "@ui/components/input";
import { SearchLauncher } from "@ui/mobile/searchLauncher";
import { SectionCard } from "@ui/mobile/sectionCard";
import { StatTiles } from "@ui/mobile/statTiles";
import { SummaryCard } from "@ui/mobile/summaryCard";
import { TileGrid } from "@ui/mobile/tileGrid";
import type { Tone } from "@ui/styles/tone";
import type { Story } from "./uiGallery.types";
import { jsx, TONES } from "./uiGallery.utils";
import { Bleed, FixedRoom, Gutter, PhoneColumn, PhoneRow } from "./uiGallery.phoneStories.styled";

/** The six meanings plus the three module tints the phone design adds. */
const PHONE_TONES = [...TONES, "violet", "orange", "teal"] as const;

const LONG_TITLE = "Sri Srinivasa Enterprises staff transport, Electronic City Phase 2";

// ── Icon tile ────────────────────────────────────────────────────────────

const iconTileControls = {
  tone: { type: "select", options: PHONE_TONES, default: "primary" },
  variant: { type: "select", options: ["tint", "filled", "plain"], default: "tint" },
  size: { type: "select", options: ["sm", "default", "md", "lg"], default: "default" },
  round: { type: "boolean", default: false },
  initials: { type: "text", default: "" },
} as const;

const iconTile: Story = {
  id: "icon-tile",
  name: "Icon tile",
  group: "Phone",
  phone: true,
  description: "The tinted square at the start of a row, a tile or a quick action. It shows an icon, or a person's initials.",
  controls: iconTileControls,
  Preview: ({ args }) => (
    <IconTile
      icon={<BusIcon />}
      initials={String(args.initials) || undefined}
      tone={args.tone as Tone}
      variant={args.variant as "tint"}
      size={args.size as "default"}
      round={Boolean(args.round)}
    />
  ),
  Examples: () => (
    <PhoneColumn>
      <PhoneRow>
        {PHONE_TONES.map((t) => (
          <IconTile key={t} tone={t} icon={<TruckIcon />} aria-label={t} />
        ))}
      </PhoneRow>
      <PhoneRow>
        {PHONE_TONES.map((t) => (
          <IconTile key={t} tone={t} variant="filled" icon={<TruckIcon />} aria-label={`${t} filled`} />
        ))}
      </PhoneRow>
      <PhoneRow>
        {(["sm", "default", "md", "lg"] as const).map((s) => (
          <IconTile key={s} size={s} icon={<WalletIcon />} />
        ))}
        <IconTile round initials="Ravi Kumar" tone="violet" />
        <IconTile round initials="M" tone="teal" />
      </PhoneRow>
    </PhoneColumn>
  ),
  code: (args) => jsx("IconTile", args, iconTileControls, { extra: ["icon={<BusIcon />}"] }),
};

// ── List row ─────────────────────────────────────────────────────────────

const listRowControls = {
  title: { type: "text", default: "KA 01 AB 1234" },
  line1: { type: "text", default: "Ravi Kumar · Electronic City" },
  line2: { type: "text", default: "Insurance ends 12 Jan" },
  line2Tone: { type: "select", options: ["muted", "danger", "warning", "success", "primary"], default: "warning" },
  tone: { type: "select", options: PHONE_TONES, default: "primary" },
  amount: { type: "text", default: "₹12,500" },
  amountTone: { type: "select", options: ["default", "success", "danger"], default: "default" },
  badge: { type: "text", default: "Due soon" },
  call: { type: "boolean", default: true },
  chevron: { type: "boolean", default: false },
  current: { type: "boolean", default: false },
  disabled: { type: "boolean", default: false },
} as const;

const listRow: Story = {
  id: "list-row",
  name: "List row",
  group: "Phone",
  phone: true,
  description:
    "One record in a phone list: icon, title, up to three short lines, an amount and badge on the right, and a call button when there is a phone number. Rows sit in one card, with a divider between them.",
  controls: listRowControls,
  Preview: ({ args }) => (
    <SectionCard variant="list">
      <ListRow
        icon={<BusIcon />}
        tone={args.tone as Tone}
        title={String(args.title)}
        lines={[
          String(args.line1),
          { content: String(args.line2), tone: args.line2Tone as "warning" },
        ]}
        amount={String(args.amount) || undefined}
        amountTone={args.amountTone as "default"}
        badge={args.badge ? { label: String(args.badge), variant: "warning" } : null}
        callHref={args.call ? "tel:+919876543210" : null}
        callLabel="Call Ravi Kumar"
        chevron={Boolean(args.chevron)}
        current={Boolean(args.current)}
        disabled={Boolean(args.disabled)}
        onClick={() => {}}
      />
    </SectionCard>
  ),
  Examples: () => (
    <PhoneColumn>
      <SectionCard title="Many rows" variant="list">
        <ListRow icon={<BusIcon />} title="KA 01 AB 1234" lines={["Ravi Kumar", { content: "FC expired 2 Dec", tone: "danger" }]} badge={{ label: "Expired", variant: "destructive" }} onClick={() => {}} />
        <ListRow initials="Manjunath S" tone="violet" title="Manjunath S" lines={["Driver · 2 shifts"]} callHref="tel:+919800000000" callLabel="Call Manjunath S" onClick={() => {}} />
        <ListRow icon={<HandCoinsIcon />} tone="success" title="Infosys payment" lines={["8 Dec · UPI"]} amount="+ ₹1,50,000" amountTone="success" onClick={() => {}} />
        <ListRow icon={<WalletIcon />} tone="danger" title="EMI overdue" lines={["HDFC · KA 01 AB 1234"]} amount="₹48,250" amountTone="danger" chevron onClick={() => {}} />
      </SectionCard>
      <SectionCard title="Long text and a big amount" variant="list">
        <ListRow
          icon={<RouteIcon />}
          tone="teal"
          title={LONG_TITLE}
          lines={[
            "Pick-up 6:30 am · drop 7:45 pm · 42 km each way",
            { content: "Note: the client asked for the same driver every day, and for the bus to wait at gate 4 if the shift runs late.", clamp: true },
          ]}
          amount="₹12,34,56,789.50"
          onClick={() => {}}
        />
      </SectionCard>
      <SectionCard title="One row, with actions" variant="list">
        <ListRow
          icon={<CalendarIcon />}
          tone="warning"
          title="Trip to close"
          lines={["Wipro · started 5 Dec"]}
          actions={<Button size="sm" variant="tonal">Close</Button>}
        />
      </SectionCard>
      <SectionCard title="Disabled and current" variant="list">
        <ListRow icon={<UserIcon />} title="Deactivated driver" lines={["Left in October"]} disabled />
        <ListRow icon={<UserIcon />} title="This device" lines={["Signed in now"]} current />
      </SectionCard>
    </PhoneColumn>
  ),
  code: () =>
    `<ListRow\n  icon={<BusIcon />}\n  title="KA 01 AB 1234"\n  lines={["Ravi Kumar", { content: "Insurance ends 12 Jan", tone: "warning" }]}\n  amount="₹12,500"\n  badge={{ label: "Due soon", variant: "warning" }}\n  callHref="tel:+919876543210"\n  href="/admin/vehicles/12"\n  linkAs={Link}\n/>`,
};

// ── Section card ─────────────────────────────────────────────────────────

const sectionCardControls = {
  title: { type: "text", default: "Needs you today" },
  meta: { type: "text", default: "3" },
  variant: { type: "select", options: ["inset", "list", "raised"], default: "list" },
  titleSize: { type: "select", options: ["section", "group"], default: "section" },
  action: { type: "boolean", default: true },
  empty: { type: "boolean", default: false },
} as const;

const sectionCard: Story = {
  id: "section-card",
  name: "Section card",
  group: "Phone",
  phone: true,
  description: "A titled block of a phone page: a card of rows (list), a padded card (inset) or a card lifted over the hero (raised).",
  controls: sectionCardControls,
  Preview: ({ args }) => (
    <SectionCard
      title={String(args.title)}
      meta={String(args.meta) || undefined}
      variant={args.variant as "list"}
      titleSize={args.titleSize as "section"}
      action={args.action ? <Button size="sm" variant="ghost">See all</Button> : undefined}
    >
      {args.empty ? (
        <ListRow variant="bare" icon={<BellIcon />} tone="success" title="Nothing waiting" lines={["You're all caught up"]} />
      ) : (
        <>
          <ListRow icon={<TruckIcon />} tone="warning" title="2 trips to close" lines={["Started before today"]} onClick={() => {}} />
          <ListRow icon={<UsersIcon />} tone="danger" title="4 drivers not marked" lines={["Attendance for today"]} onClick={() => {}} />
        </>
      )}
    </SectionCard>
  ),
  Examples: () => (
    <PhoneColumn>
      <SectionCard title="List" variant="list">
        <ListRow icon={<FuelIcon />} title="Diesel this month" lines={["1,240 L"]} />
      </SectionCard>
      <SectionCard title="Inset" variant="inset" footer="Updated just now">
        <ListRow variant="bare" icon={<WalletIcon />} title="Clients owe" amount="₹3,50,250" />
      </SectionCard>
      <SectionCard title="Raised" variant="raised">
        <ListRow variant="bare" icon={<HomeIcon />} title="On top of the hero" />
      </SectionCard>
      <SectionCard title="Operations" titleSize="group" variant="list">
        <ListRow icon={<BusIcon />} title="Group-sized title, as on More" />
      </SectionCard>
    </PhoneColumn>
  ),
  code: (args) => jsx("SectionCard", args, sectionCardControls, { skip: ["action", "empty"], body: "<ListRow … />" }),
};

// ── Tile grid ────────────────────────────────────────────────────────────

const TILES = [
  { id: "vehicles", label: "Vehicles", icon: <BusIcon />, tone: "primary" as Tone, count: 3, countLabel: "3 documents expiring" },
  { id: "drivers", label: "Drivers", icon: <UsersIcon />, tone: "violet" as Tone },
  { id: "trips", label: "Trips", icon: <RouteIcon />, tone: "teal" as Tone, count: 2, countLabel: "2 trips to close" },
  { id: "diesel", label: "Diesel", icon: <FuelIcon />, tone: "orange" as Tone },
  { id: "repairs", label: "Repairs", icon: <WrenchIcon />, tone: "warning" as Tone },
  { id: "loans", label: "Loans", icon: <LandmarkIcon />, tone: "danger" as Tone, count: 12, countLabel: "12 EMIs overdue" },
  { id: "clients", label: "Client payments", icon: <ReceiptIcon />, tone: "success" as Tone },
  { id: "salaries", label: "Salaries", icon: <WalletIcon />, tone: "info" as Tone },
];

const tileGridControls = {
  columns: { type: "select", options: ["4", "3"], default: "4" },
  size: { type: "select", options: ["md", "lg"], default: "md" },
  tiles: { type: "number", default: 8, min: 1, max: 8 },
  counts: { type: "boolean", default: true },
} as const;

const tileGrid: Story = {
  id: "tile-grid",
  name: "Tile grid",
  group: "Phone",
  phone: true,
  description: "Module tiles: an icon with a label under it, and a red count when something is waiting there. Used for Home's quick actions and the More screen.",
  controls: tileGridControls,
  Preview: ({ args }) => (
    <TileGrid
      columns={Number(args.columns) as 4}
      size={args.size as "md"}
      items={TILES.slice(0, Number(args.tiles)).map((t) => ({
        ...t,
        count: args.counts ? t.count : undefined,
        onClick: () => {},
      }))}
    />
  ),
  Examples: () => (
    <PhoneColumn>
      <TileGrid items={TILES.map((t) => ({ ...t, onClick: () => {} }))} />
      <TileGrid columns={3} size="lg" items={TILES.slice(0, 3).map((t) => ({ ...t, variant: "filled", onClick: () => {} }))} />
      <TileGrid items={TILES.slice(0, 1).map((t) => ({ ...t, onClick: () => {} }))} currentId="vehicles" />
    </PhoneColumn>
  ),
  code: (args) => jsx("TileGrid", args, tileGridControls, { skip: ["tiles", "counts"], extra: ["items={tiles}", "linkAs={Link}"] }),
};

// ── Stat tiles ───────────────────────────────────────────────────────────

const STATS = [
  { id: "road", label: "on road", value: "6", unit: "trips", icon: <RouteIcon />, tone: "teal" as Tone },
  { id: "marked", label: "marked today", value: "14/18", unit: "drivers", icon: <UsersIcon />, tone: "violet" as Tone },
  { id: "vehicles", label: "active", value: "21/24", unit: "vehicles", icon: <BusIcon />, tone: "primary" as Tone },
  { id: "diesel", label: "this month", value: "12,48,560", unit: "L", icon: <FuelIcon />, tone: "orange" as Tone },
];

const statTilesControls = {
  columns: { type: "select", options: ["2", "3"], default: "2" },
  count: { type: "number", default: 4, min: 1, max: 4 },
  loading: { type: "boolean", default: false },
} as const;

const statTiles: Story = {
  id: "stat-tiles",
  name: "Stat tiles",
  group: "Phone",
  phone: true,
  description: "Home's Today figures: a big number, its unit and what it counts, two to a row. While loading, the tiles keep their size.",
  controls: statTilesControls,
  Preview: ({ args }) => (
    <StatTiles columns={Number(args.columns) as 2} loading={Boolean(args.loading)} stats={STATS.slice(0, Number(args.count))} />
  ),
  Examples: () => (
    <PhoneColumn>
      <StatTiles stats={STATS} />
      <StatTiles stats={STATS} loading />
      <StatTiles columns={3} stats={STATS.slice(0, 3)} />
    </PhoneColumn>
  ),
  code: (args) => jsx("StatTiles", args, statTilesControls, { skip: ["count"], extra: ["stats={stats}"] }),
};

// ── Hero header ──────────────────────────────────────────────────────────

const heroHeaderControls = {
  eyebrow: { type: "text", default: "Monday, 8 December" },
  title: { type: "text", default: "Good morning, Deekshit" },
  search: { type: "boolean", default: true },
  overlap: { type: "boolean", default: true },
} as const;

const heroHeader: Story = {
  id: "hero-header",
  name: "Hero header",
  group: "Phone",
  phone: true,
  description: "Home's navy header: the brand and the bell, the search box, and a card that overlaps its bottom edge.",
  controls: heroHeaderControls,
  Preview: ({ args }) => (
    <Bleed>
      <HeroHeader
        brand={<HeroBrand name="SS Logistics" subtitle="Operations" />}
        actions={<Button variant="ghost" size="icon" aria-label="Notifications"><BellIcon /></Button>}
        eyebrow={String(args.eyebrow)}
        title={String(args.title)}
        overlap={Boolean(args.overlap)}
      >
        {args.search ? <SearchLauncher variant="onNavy" placeholder="Search vehicles, drivers, trips" onClick={() => {}} /> : null}
      </HeroHeader>
      {args.overlap ? (
        <Gutter>
          <HeroOverlap>
            <SectionCard title="Today" variant="raised">
              <StatTiles stats={STATS} />
            </SectionCard>
          </HeroOverlap>
        </Gutter>
      ) : null}
    </Bleed>
  ),
  code: (args) =>
    jsx("HeroHeader", args, heroHeaderControls, { skip: ["search"], extra: ["brand={<HeroBrand name=\"SS Logistics\" />}"], body: "<SearchLauncher variant=\"onNavy\" … />" }),
};

// ── Search launcher ──────────────────────────────────────────────────────

const searchLauncherControls = {
  placeholder: { type: "text", default: "Search vehicles, drivers, trips" },
  variant: { type: "select", options: ["default", "onNavy"], default: "default" },
} as const;

const searchLauncher: Story = {
  id: "search-launcher",
  name: "Search launcher",
  group: "Phone",
  phone: true,
  description: "Looks like a search field but is a button: tapping it opens the Search screen, where the typing happens.",
  controls: searchLauncherControls,
  Preview: ({ args }) => (
    <SearchLauncher placeholder={String(args.placeholder)} variant={args.variant as "default"} onClick={() => {}} />
  ),
  Examples: () => (
    <PhoneColumn>
      <SearchLauncher placeholder="Search" onClick={() => {}} />
      <Bleed>
        <HeroHeader title="On navy">
          <SearchLauncher variant="onNavy" placeholder="Search vehicles, drivers, trips and clients" onClick={() => {}} />
        </HeroHeader>
      </Bleed>
    </PhoneColumn>
  ),
  code: (args) => jsx("SearchLauncher", args, searchLauncherControls, { always: ["placeholder"], extra: ["href=\"/admin/search\"", "linkAs={Link}"] }),
};

// ── Phone search ─────────────────────────────────────────────────────────

function PhoneSearchPreview() {
  const [query, setQuery] = useState("ravi");
  return (
    <PhoneSearch label="Search drivers" active={query !== ""} onCancel={() => setQuery("")}>
      <Input placeholder="Search drivers" value={query} onChange={(e) => setQuery(e.target.value)} />
    </PhoneSearch>
  );
}

const phoneSearch: Story = {
  id: "phone-search",
  name: "Phone search",
  group: "Phone",
  phone: true,
  description:
    "A list page's search on a phone. The magnifier sits in the top bar; tapping it opens the field under the bar with Cancel. It stays open while it holds a query and folds away when emptied. Shown here open, with a query (the magnifier needs the page's top bar).",
  controls: {},
  Preview: PhoneSearchPreview as Story["Preview"],
  code: () =>
    `<PhoneSearch label="Search drivers" active={query !== ""} onCancel={() => setQuery("")}>\n  <Input placeholder="Search drivers" value={query} onChange={…} />\n</PhoneSearch>`,
};

// ── Summary card ─────────────────────────────────────────────────────────

const summaryCardControls = {
  label: { type: "text", default: "Clients owe" },
  value: { type: "text", default: "₹3,50,250" },
  variant: { type: "select", options: ["navy", "plain"], default: "navy" },
  stats: { type: "boolean", default: true },
  alert: { type: "text", default: "12 EMIs overdue" },
  loading: { type: "boolean", default: false },
} as const;

const summaryCard: Story = {
  id: "summary-card",
  name: "Summary card",
  group: "Phone",
  phone: true,
  description: "One big figure with a few smaller ones under it, for the top of a money list or Home's Money block.",
  controls: summaryCardControls,
  Preview: ({ args }) => (
    <SummaryCard
      label={String(args.label)}
      value={String(args.value)}
      variant={args.variant as "navy"}
      loading={Boolean(args.loading)}
      alert={String(args.alert) || undefined}
      stats={
        args.stats
          ? [
              { id: "loans", label: "Loans outstanding", value: "₹55,39,150" },
              { id: "overdue", label: "Overdue", value: "₹48,250", tone: "danger" },
            ]
          : undefined
      }
    />
  ),
  Examples: () => (
    <PhoneColumn>
      <SummaryCard label="Outstanding" value="₹55,39,150" stats={[{ id: "a", label: "Paid", value: "₹12,00,000", tone: "success" }]} />
      <SummaryCard label="Outstanding" value="₹12,34,56,78,901.50" variant="plain" />
      <SummaryCard label="Loading" value="" loading />
    </PhoneColumn>
  ),
  code: (args) => jsx("SummaryCard", args, summaryCardControls, { skip: ["stats"] }),
};

// ── Bottom bar ───────────────────────────────────────────────────────────

const bottomBarControls = {
  active: { type: "select", options: ["home", "trips", "attendance", "more"], default: "home" },
  tripsCount: { type: "number", default: 2, min: 0, max: 120 },
  moreCount: { type: "number", default: 0, min: 0, max: 120 },
  centre: { type: "boolean", default: true },
} as const;

function BottomBarPreview({ args }: { args: Record<string, unknown> }) {
  const [open, setOpen] = useState(false);
  const items = [
    { id: "home", label: "Home", icon: <HomeIcon /> },
    { id: "trips", label: "Trips", icon: <RouteIcon />, count: Number(args.tripsCount) || undefined },
    { id: "attendance", label: "Attendance", icon: <CalendarIcon /> },
    { id: "more", label: "More", icon: <MenuIcon />, count: Number(args.moreCount) || undefined },
  ].map((i) => ({ ...i, active: i.id === args.active, onClick: () => {} }));
  return (
    <FixedRoom>
      <BottomBar
        items={items}
        centreAction={
          args.centre ? { label: "Add new", icon: <PlusIcon />, expanded: open, onClick: () => setOpen((o) => !o) } : undefined
        }
      />
    </FixedRoom>
  );
}

const bottomBar: Story = {
  id: "bottom-bar",
  name: "Bottom bar",
  group: "Phone",
  phone: true,
  description:
    "The phone's main navigation: Home, Trips, a raised \"+\" in the middle that opens Add new, Attendance and More. A tab with something waiting carries a red count.",
  controls: bottomBarControls,
  Preview: BottomBarPreview as Story["Preview"],
  code: () =>
    `<BottomBar\n  items={[{ id: "home", label: "Home", icon: <HomeIcon />, href: "/admin", active: true }, …]}\n  centreAction={{ label: "Add new", icon: <PlusIcon />, onClick: openSheet }}\n  linkAs={Link}\n/>`,
};

// ── Action bar ───────────────────────────────────────────────────────────

const actionBarControls = {
  summary: { type: "text", default: "3 drivers changed" },
  detail: { type: "text", default: "Not saved yet" },
  busy: { type: "boolean", default: false },
  error: { type: "text", default: "" },
  done: { type: "text", default: "" },
} as const;

const actionBar: Story = {
  id: "action-bar",
  name: "Action bar",
  group: "Phone",
  phone: true,
  description: "Unsaved work on a phone page: what is pending on the left, word buttons on the right, docked above the bottom bar. The page leaves room for it, so it never covers a row.",
  controls: actionBarControls,
  Preview: ({ args }) => (
    <FixedRoom>
      <ActionBar
        summary={String(args.summary)}
        detail={String(args.detail) || undefined}
        busy={Boolean(args.busy)}
        error={String(args.error) || undefined}
        done={String(args.done) || undefined}
        secondary={<Button variant="ghost" size="sm">Discard</Button>}
        primary={<Button size="sm" disabled={Boolean(args.busy)}>{args.error ? "Try again" : "Save"}</Button>}
      />
    </FixedRoom>
  ),
  code: (args) =>
    jsx("ActionBar", args, actionBarControls, { extra: ["secondary={<Button variant=\"ghost\">Discard</Button>}", "primary={<Button>Save</Button>}"] }),
};

// ── Record hero ──────────────────────────────────────────────────────────

const recordHeroControls = {
  eyebrow: { type: "text", default: "Vehicle loan · SF-HYD-7781" },
  title: { type: "text", default: "Shriram Finance" },
  subtitle: { type: "text", default: "TS 08 UA 7733 · Sri Srinivasa Enterprises" },
  tiles: { type: "boolean", default: true },
  note: { type: "text", default: "EMI 17 of ₹41,300 is overdue." },
  percent: { type: "number", default: 33, min: 0, max: 100 },
} as const;

const recordHero: Story = {
  id: "record-hero",
  name: "Record hero",
  group: "Phone",
  phone: true,
  description: "The navy head of a record page: what it is, its name or big figure, two figures on tiles, a note and how far along it is.",
  controls: recordHeroControls,
  Preview: ({ args }) => (
    <RecordHero
      eyebrow={String(args.eyebrow) || undefined}
      badge={<Badge variant="destructive">1 overdue</Badge>}
      title={String(args.title) || undefined}
      subtitle={String(args.subtitle) || undefined}
      tiles={args.tiles ? [{ id: "left", value: "₹10,78,800", label: "Left to pay" }, { id: "emi", value: "₹41,300", label: "EMI on the 7th" }] : undefined}
      note={args.note ? { icon: <AlertTriangleIcon size={16} />, content: String(args.note), tone: "danger" } : null}
      progress={{ percent: Number(args.percent) || 0, start: "16 of 48 EMIs paid", end: "Ends Nov 2029" }}
    />
  ),
  Examples: () => (
    <PhoneColumn>
      <RecordHero eyebrow="They owe you" value="₹3,50,250.50" tiles={[{ id: "b", value: "₹4,50,250.50", label: "Billed" }, { id: "p", value: "₹1,00,000", label: "Paid" }]} />
    </PhoneColumn>
  ),
  code: (args) => jsx("RecordHero", args, recordHeroControls, { skip: ["tiles", "note", "percent"], extra: ["tiles={[…]}", "note={{ content: …, tone: \"danger\" }}", "progress={{ percent, start, end }}"] }),
};

// ── Fact tiles ───────────────────────────────────────────────────────────

const factTilesControls = {
  tone: { type: "select", options: ["default", "danger", "warning", "success"], default: "danger" },
  loading: { type: "boolean", default: false },
} as const;

const factTiles: Story = {
  id: "fact-tiles",
  name: "Fact tiles",
  group: "Phone",
  phone: true,
  description: "Two figures to a row under a record's head: a paper's date, mileage, what repairs cost. A tone tints a tile that needs acting on.",
  controls: factTilesControls,
  Preview: ({ args }) => (
    <FactTiles>
      <FactTile label="Insurance until" value="14 Dec 2026" sub="5 days left" tone={args.tone as "danger"} loading={Boolean(args.loading)} />
      <FactTile label="FC valid until" value="22 Aug 2027" sub="8 months left" loading={Boolean(args.loading)} />
      <FactTile label="Mileage" value="3.9 km/L" sub="should be 4.2" loading={Boolean(args.loading)} />
      <FactTile label="Repairs" value="₹1,84,600" sub="2 jobs" loading={Boolean(args.loading)} />
    </FactTiles>
  ),
  code: (args) => `<FactTiles>\n  <FactTile label="Insurance until" value="14 Dec 2026" sub="5 days left"${args.tone !== "default" ? ` tone="${args.tone}"` : ""} />\n  …\n</FactTiles>`,
};

// ── Fact list ────────────────────────────────────────────────────────────

const factList: Story = {
  id: "fact-list",
  name: "Fact list",
  group: "Phone",
  phone: true,
  description: "Label on the left, value on the right, one line each: a loan's principal and interest, a funding's interest so far.",
  controls: {},
  Preview: () => (
    <FactList
      items={[
        { id: "so-far", label: "Interest so far", value: "₹49,350.00" },
        { id: "paid", label: "Interest paid", value: "₹43,350.00", tone: "success" },
        { id: "due", label: "Interest due now", value: "₹6,000.00", tone: "warning" },
        { id: "late", label: "Overdue", value: "₹41,300", tone: "danger" },
      ]}
    />
  ),
  code: () => `<FactList items={[{ id: "paid", label: "Interest paid", value: "₹43,350.00", tone: "success" }, …]} />`,
};

// ── Date tile ────────────────────────────────────────────────────────────

const dateTileControls = {
  date: { type: "text", default: "2026-12-12" },
  tone: { type: "select", options: ["primary", "success", "warning", "neutral", "danger"], default: "primary" },
} as const;

const dateTile: Story = {
  id: "date-tile",
  name: "Date tile",
  group: "Phone",
  phone: true,
  description: "A trip's day at the start of its card: weekday, day and month, tinted by what the day means.",
  controls: dateTileControls,
  Preview: ({ args }) => <DateTile date={String(args.date) || "2026-12-12"} tone={args.tone as Tone} />,
  Examples: () => (
    <PhoneRow>
      <DateTile date="2026-12-08" tone="warning" />
      <DateTile date="2026-12-09" tone="success" />
      <DateTile date="2026-12-12" tone="primary" />
      <DateTile date="2026-11-28" tone="neutral" />
      <DateTile date="2026-11-20" tone="danger" />
    </PhoneRow>
  ),
  code: (args) => jsx("DateTile", args, dateTileControls, { always: ["date"] }),
};

// ── Filter chips ─────────────────────────────────────────────────────────

const filterChips: Story = {
  id: "filter-chips",
  name: "Filter chips",
  group: "Phone",
  phone: true,
  description: "A row of chips that narrows a list, with counts; the chosen one is filled. For a choice inside a form use a Select.",
  controls: {},
  Preview: function FilterChipsPreview() {
    const [value, setValue] = useState("all");
    return (
      <FilterChips
        label="Show"
        value={value}
        onChange={setValue}
        items={[
          { key: "all", label: "All", count: 5 },
          { key: "owes", label: "Owes money", count: 3 },
          { key: "inactive", label: "Not active", count: 0 },
        ]}
      />
    );
  },
  code: () => `<FilterChips label="Show" value={value} onChange={setValue} items={[{ key: "all", label: "All", count: 5 }, …]} />`,
};

// ── Notice card ──────────────────────────────────────────────────────────

const noticeCardControls = {
  title: { type: "text", default: "3 papers need attention" },
  description: { type: "text", default: "1 FC expired · 2 insurance ending" },
  pressed: { type: "boolean", default: false },
} as const;

const noticeCard: Story = {
  id: "notice-card",
  name: "Notice card",
  group: "Phone",
  phone: true,
  description: "A dark card above a list for something that needs attention. A tap narrows the list to it; pressed shows a × to show all again.",
  controls: noticeCardControls,
  Preview: ({ args }) => (
    <NoticeCard
      icon={<FileTextIcon size={20} />}
      title={String(args.title)}
      description={String(args.description) || undefined}
      pressed={Boolean(args.pressed)}
      onClick={() => {}}
    />
  ),
  code: (args) => jsx("NoticeCard", args, noticeCardControls, { always: ["title"], extra: ["icon={<FileTextIcon />}", "onClick={narrow}"] }),
};

// ── Form card ────────────────────────────────────────────────────────────

const formCardControls = {
  title: { type: "text", default: "When" },
  description: { type: "text", default: "" },
} as const;

const formCard: Story = {
  id: "form-card",
  name: "Form card",
  group: "Phone",
  phone: true,
  description: "One white card of fields in a phone form sheet, with its heading. On desktop it is just its fields.",
  controls: formCardControls,
  Preview: ({ args }) => (
    <FormCard title={String(args.title) || undefined} description={String(args.description) || undefined} action={<Button variant="outline" size="sm">Swap</Button>}>
      <Input aria-label="Starts" placeholder="Select date" />
    </FormCard>
  ),
  code: (args) => jsx("FormCard", args, formCardControls, { children: "…fields…" }),
};

/** The parts of the phone design, drawn in a phone frame. */
export const PHONE_STORIES: Story[] = [
  bottomBar,
  heroHeader,
  searchLauncher,
  phoneSearch,
  statTiles,
  tileGrid,
  sectionCard,
  listRow,
  iconTile,
  summaryCard,
  actionBar,
  recordHero,
  factTiles,
  factList,
  dateTile,
  filterChips,
  noticeCard,
  formCard,
];
