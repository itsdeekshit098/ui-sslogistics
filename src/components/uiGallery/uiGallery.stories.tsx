"use client";

import { useState, type Ref } from "react";
import { Accordion, AccordionItem } from "@ui/components/accordion";
import { Alert } from "@ui/components/alert";
import { Avatar } from "@ui/components/avatar";
import { Badge, type BadgeVariant } from "@ui/components/badge";
import { Button, type ButtonSize, type ButtonVariant } from "@ui/components/button";
import { CardContent, CardDescription, CardHeader, CardTitle } from "@ui/components/card";
import { Checkbox, CheckboxGroup } from "@ui/components/checkbox";
import { MultiSelect } from "@ui/components/multiSelect";
import { Chip } from "@ui/components/chip";
import { DatePicker } from "@ui/components/datePicker";
import { FormField } from "@ui/components/formField";
import { Input } from "@ui/components/input";
import { Label } from "@ui/components/label";
import { Radio, RadioGroup } from "@ui/components/radio";
import { StatusDot } from "@ui/components/statusDot";
import { Highlight } from "@ui/components/highlight";
import { TruncatedText } from "@ui/components/truncatedText";
import { PageContainer } from "@ui/patterns/pageContainer";
import { PasswordInput } from "@ui/components/passwordInput";
import { FilterButton } from "@ui/patterns/filterButton";
import { PeriodStepper } from "@ui/patterns/periodStepper";
import { LoadingOverlay } from "@ui/components/loadingOverlay";
import { Combobox } from "@ui/components/combobox";
import { BottomSheet } from "@ui/components/bottomSheet";
import {
  Modal,
  ModalBody,
  ModalContent,
  ModalDescription,
  ModalFooter,
  ModalHeader,
  ModalTitle,
} from "@ui/components/modal";
import { DataTable, type ColumnDef } from "@ui/patterns/dataTable";
import { EnterpriseTable, type EnterpriseColumn } from "@ui/patterns/enterpriseTable";
import { PageHeader } from "@ui/patterns/pageHeader";
import { Menu } from "@ui/components/menu";
import { Money } from "@ui/components/money";
import { MoneyInput } from "@ui/components/moneyInput";
import { MonthPicker } from "@ui/components/monthPicker";
import { Pagination } from "@ui/components/pagination";
import { SegmentedControl } from "@ui/components/segmentedControl";
import { Select, SelectContent, SelectItem, SelectValue } from "@ui/components/select";
import { Skeleton } from "@ui/components/skeleton";
import { Spinner, type SpinnerSize } from "@ui/components/spinner";
import { NumberPlate } from "@ui/components/numberPlate";
import { RefreshRail } from "@ui/components/refreshRail";
import { Switch } from "@ui/components/switch";
import { Text } from "@ui/components/text";
import { Tabs } from "@ui/components/tabs";
import { ToastProvider, useToast, type ToastPosition } from "@ui/components/toast";
import { Tooltip } from "@ui/components/tooltip";
import { ConfirmModal } from "@ui/patterns/confirmModal";
import { EmptyState } from "@ui/patterns/emptyState";
import { StatCard } from "@ui/patterns/statCard";
import {
  ArrowRightIcon,
  ChevronDownIcon,
  ChevronRightIcon,
  DownloadIcon,
  FilterIcon,
  PencilIcon,
  PhoneIcon,
  PlusIcon,
  SearchIcon,
  TrashIcon,
  TruckIcon,
  WalletIcon,
} from "@ui/icons";
import { todayInIndia } from "@/lib/dateOnly";
import type { Args, Story } from "./uiGallery.types";
import { jsx, TONES } from "./uiGallery.utils";
import { DESKTOP_STORIES, FOUNDATION_STORIES } from "./uiGallery.desktopStories";
import { PHONE_STORIES } from "./uiGallery.phoneStories";
import { Box2, Box3, Box5, Box6, Grid, Grid2, Paragraph2, Paragraph3, Row10, Row11, Row2, Row3, Row6, Row7, Row8, Row9, Stack, Stack2, Stack3, Stack4, Stack5, Stack7, StyledCard, StyledCard2, StyledInput, StyledMoneyInput, StyledNumberInput, StyledPanel, StyledSelectTrigger, StyledStatStrip, StyledTextarea, Text10, Text2, Text3, Text4, Text5, Text6, Text7, Text8, Text9, TypeSample, StyledBox4, StyledBox42, StyledRow4, StyledRow5, StyledStack6 } from "./uiGallery.stories.styled";

const BUTTON_VARIANTS: readonly ButtonVariant[] = ["default", "destructive", "outline", "secondary", "ghost", "link"];
const BUTTON_SIZES: readonly ButtonSize[] = ["default", "sm", "lg", "icon"];
const BADGE_VARIANTS: readonly BadgeVariant[] = [
  "default",
  "secondary",
  "destructive",
  "success",
  "warning",
  "info",
  "outline",
  "success-subtle",
  "warning-subtle",
  "destructive-subtle",
  "info-subtle",
  "neutral-subtle",
];
const SPINNER_SIZES: readonly SpinnerSize[] = ["xs", "sm", "md", "lg", "xl"];

const Row = ({ children }: { children: React.ReactNode }) => (
  <Row2>{children}</Row2>
);

/** Dummy data in the shape of this business, so the previews read like the real app. */
const VEHICLES = [
  { value: "TN-38-BX-4021", label: "TN 38 BX 4021 · Tipper" },
  { value: "TN-38-CD-1187", label: "TN 38 CD 1187 · Bus" },
  { value: "KA-01-AB-7733", label: "KA 01 AB 7733 · Trailer" },
];

// ───────────────────────── Actions ─────────────────────────

const buttonControls = {
  children: { type: "text", default: "Save changes" },
  variant: { type: "select", options: BUTTON_VARIANTS, default: "default" },
  size: { type: "select", options: BUTTON_SIZES, default: "default" },
  icon: { type: "boolean", default: false },
  trailingIcon: { type: "boolean", default: false },
  hiddenLabel: { type: "boolean", default: false },
  loading: { type: "boolean", default: false },
  fullWidth: { type: "boolean", default: false },
  justify: { type: "select", options: ["center", "start", "between"], default: "center" },
  asLink: { type: "boolean", default: false },
  disabled: { type: "boolean", default: false },
} as const;

const button: Story = {
  id: "button",
  phone: true,
  name: "Button",
  group: "Actions",
  description:
    "The one action control. `variant` is how it looks, `size` how big. `icon` / `trailingIcon` add icons, `hiddenLabel` shows the icon only (the label is still read out), `loading` swaps the icon for a spinner, `fullWidth` + `justify` fill a row. `asChild` gives the look to a link.",
  controls: buttonControls,
  Preview: ({ args }) => {
    const button = (
      <Button
        variant={args.variant as ButtonVariant}
        size={args.size as ButtonSize}
        icon={args.icon ? <DownloadIcon size={16} /> : undefined}
        trailingIcon={args.trailingIcon ? <ChevronDownIcon size={16} /> : undefined}
        hiddenLabel={Boolean(args.hiddenLabel)}
        loading={Boolean(args.loading)}
        fullWidth={Boolean(args.fullWidth)}
        justify={args.justify as "center"}
        href={args.asLink ? "https://example.com" : undefined}
        target={args.asLink ? "_blank" : undefined}
        disabled={Boolean(args.disabled)}
      >
        {args.size === "icon" && !args.icon ? <PlusIcon size={16} /> : String(args.children)}
      </Button>
    );
    return args.fullWidth ? <Box2>{button}</Box2> : button;
  },
  Examples: () => (
    <Stack>
      <Row>
        <Button href="https://example.com" target="_blank" variant="outline" trailingIcon={<ArrowRightIcon size={16} />}>
          Link to another site
        </Button>
        <Button href="/sample.csv" download variant="link">
          Download a file
        </Button>
      </Row>
      <Row>
        {BUTTON_VARIANTS.map((v) => (
          <Button key={v} variant={v}>
            {v}
          </Button>
        ))}
      </Row>
      <Row>
        <Button size="sm">Small</Button>
        <Button>Default</Button>
        <Button size="lg">Large</Button>
        <Button size="icon" aria-label="Add">
          <PlusIcon size={16} />
        </Button>
        <Button disabled>Disabled</Button>
      </Row>
      <Row>
        <Button icon={<PlusIcon size={16} />}>Add vehicle</Button>
        <Button variant="outline" icon={<DownloadIcon size={16} />}>
          Export CSV
        </Button>
        <Button variant="secondary" trailingIcon={<ArrowRightIcon size={16} />}>
          Next
        </Button>
        <Button variant="outline" loading icon={<DownloadIcon size={16} />}>
          Exporting
        </Button>
      </Row>
      <Row>
        <Button hiddenLabel size="sm" variant="outline" icon={<PencilIcon size={14} />}>
          Edit
        </Button>
        <Button hiddenLabel variant="outline" icon={<FilterIcon size={16} />}>
          Filters
        </Button>
        <Button hiddenLabel size="lg" variant="destructive" icon={<TrashIcon size={18} />}>
          Delete
        </Button>
      </Row>
      <Box2>
        <Button fullWidth justify="between" variant="outline" trailingIcon={<ChevronRightIcon size={16} />}>
          Vehicle documents
        </Button>
      </Box2>
    </Stack>
  ),
  code: (args) =>
    jsx("Button", { ...args, asLink: false }, buttonControls, {
      children: args.hiddenLabel || args.size !== "icon" ? "children" : undefined,
      skip: ["icon", "trailingIcon"],
      extra: [
        ...(args.asLink ? ['href="https://example.com"', 'target="_blank"'] : []),
        ...(args.icon ? ["icon={<DownloadIcon size={16} />}"] : []),
        ...(args.trailingIcon ? ["trailingIcon={<ChevronDownIcon size={16} />}"] : []),
      ],
    }),
};

const menu: Story = {
  id: "menu",
  name: "Menu",
  group: "Actions",
  description: "A menu of actions behind a “⋯” button. A bottom sheet on phones.",
  controls: {
    placement: {
      type: "select",
      options: ["bottom-start", "bottom-end", "top-start", "top-end"],
      default: "bottom-start",
    },
  },
  Preview: ({ args }) => (
    <Menu
      label="Row actions"
      placement={args.placement as "bottom-start"}
      trigger={({ ref, ...props }) => (
        <Button variant="outline" ref={ref as Ref<HTMLButtonElement>} {...props}>
          Actions
        </Button>
      )}
      items={[
        {
          key: "edit",
          label: "Edit",
          icon: <PencilIcon size={16} />,
          onSelect: () => {},
        },
        {
          key: "pay",
          label: "Record payment",
          icon: <WalletIcon size={16} />,
          onSelect: () => {},
        },
        {
          key: "delete",
          label: "Delete",
          icon: <TrashIcon size={16} />,
          tone: "danger",
          separatorBefore: true,
          onSelect: () => {},
        },
      ]}
    />
  ),
  code: (args) =>
    `<Menu\n  label="Row actions"${args.placement !== "bottom-start" ? `\n  placement="${args.placement}"` : ""}\n  trigger={(props) => <Button variant="outline" {...props}>Actions</Button>}\n  items={[{ key: "edit", label: "Edit", onSelect }, …]}\n/>`,
};

const tooltipControls = {
  content: { type: "text", default: "Mark this EMI as paid" },
  placement: {
    type: "select",
    options: [
      "top",
      "top-start",
      "top-end",
      "bottom",
      "bottom-start",
      "bottom-end",
      "left",
      "left-start",
      "left-end",
      "right",
      "right-start",
      "right-end",
    ],
    default: "top",
  },
  appearance: { type: "select", options: ["inverse", "neutral"], default: "inverse" },
  size: { type: "select", options: ["sm", "md", "lg"], default: "md" },
  trigger: { type: "select", options: ["hover focus", "click", "hover", "focus"], default: "hover focus" },
  delay: { type: "number", default: 200, min: 0, max: 2000, step: 100 },
  maxWidth: { type: "number", default: 250, min: 120, max: 500, step: 10 },
  arrow: { type: "boolean", default: true },
  interactive: { type: "boolean", default: false },
  disabled: { type: "boolean", default: false },
} as const;

const tooltip: Story = {
  id: "tooltip",
  name: "Tooltip",
  group: "Actions",
  description:
    "A short hint. `placement` picks one of 12 spots (it flips when there is no room), `appearance` dark or light, `trigger` hover, focus and/or click. `interactive` lets it hold a link; `open` / `onOpenChange` control it from outside. Escape closes it.",
  controls: tooltipControls,
  Preview: ({ args }) => (
    <Tooltip
      content={String(args.content)}
      placement={args.placement as "top"}
      appearance={args.appearance as "inverse"}
      size={args.size as "md"}
      trigger={String(args.trigger).split(" ") as ("hover" | "focus" | "click")[]}
      delay={Number(args.delay)}
      maxWidth={Number(args.maxWidth)}
      arrow={Boolean(args.arrow)}
      interactive={Boolean(args.interactive)}
      disabled={Boolean(args.disabled)}
    >
      <Button variant="outline">{args.trigger === "click" ? "Click me" : "Hover me"}</Button>
    </Tooltip>
  ),
  Examples: () => (
    <Row>
      <Tooltip content="Export the filtered list as CSV" placement="bottom-start">
        <Button hiddenLabel variant="outline" icon={<DownloadIcon size={16} />}>
          Export
        </Button>
      </Tooltip>
      <Tooltip
        appearance="neutral"
        size="lg"
        maxWidth={320}
        content="The EMI is overdue when it is unpaid after its due date. Waived and bounced EMIs are not counted."
      >
        <Button variant="ghost">What counts as overdue?</Button>
      </Tooltip>
      <Tooltip trigger="click" appearance="neutral" interactive content={<Text>Opened by a click. Click outside or press Escape to close.</Text>}>
        <Button variant="outline">Click for details</Button>
      </Tooltip>
      <Tooltip content="You can't delete a vehicle with trips" placement="right" size="sm">
        <Button variant="destructive" disabled>
          Delete
        </Button>
      </Tooltip>
    </Row>
  ),
  code: (args) =>
    jsx("Tooltip", args, tooltipControls, {
      always: ["content"],
      skip: ["trigger"],
      extra:
        args.trigger === "hover focus"
          ? []
          : [`trigger={${JSON.stringify(String(args.trigger).includes(" ") ? String(args.trigger).split(" ") : args.trigger)}}`],
      body: "<Button>Hover me</Button>",
    }),
};

// ───────────────────────── Inputs ─────────────────────────

const inputControls = {
  placeholder: { type: "text", default: "Search vehicles" },
  fieldSize: { type: "select", options: ["default", "sm", "lg"], default: "default" },
  icon: { type: "boolean", default: false },
  prefix: { type: "text", default: "" },
  suffix: { type: "text", default: "" },
  clearable: { type: "boolean", default: false },
  loading: { type: "boolean", default: false },
  disabled: { type: "boolean", default: false },
  invalid: { type: "boolean", default: false },
} as const;

const input: Story = {
  id: "input",
  name: "Input",
  group: "Inputs",
  description:
    "A single-line text field. `prefix` / `suffix` put text inside it (₹, km), `icon` / `trailingIcon` icons, `clearable` a × button that empties it, `loading` a spinner. Without them it is the plain input.",
  controls: inputControls,
  Preview: ({ args }) => (
    <StyledInput
      placeholder={String(args.placeholder)}
      fieldSize={args.fieldSize as "default"}
      icon={args.icon ? <SearchIcon size={16} /> : undefined}
      prefix={args.prefix ? String(args.prefix) : undefined}
      suffix={args.suffix ? String(args.suffix) : undefined}
      clearable={Boolean(args.clearable)}
      loading={Boolean(args.loading)}
      disabled={Boolean(args.disabled)}
      aria-invalid={args.invalid ? true : undefined}
    />
  ),
  Examples: () => (
    <Stack>
      <StyledInput icon={<SearchIcon size={16} />} clearable defaultValue="TN 38" placeholder="Search vehicles" />
      <StyledInput prefix="₹" placeholder="0.00" inputMode="decimal" />
      <StyledInput suffix="km" placeholder="Distance" inputMode="numeric" />
      <StyledInput prefix="+91" icon={<PhoneIcon size={16} />} placeholder="Phone number" />
      <StyledInput icon={<TruckIcon size={16} />} loading defaultValue="KA 01 AB 7733" />
      <StyledInput fieldSize="sm" placeholder="Small, level with a small button" />
      <StyledInput fieldSize="lg" placeholder="Large" />
    </Stack>
  ),
  code: (args) =>
    jsx("Input", args, inputControls, {
      skip: ["invalid", "icon"],
      extra: [...(args.icon ? ["icon={<SearchIcon size={16} />}"] : []), ...(args.invalid ? ["aria-invalid"] : [])],
    }),
};

const textareaControls = {
  placeholder: { type: "text", default: "Add a note for the next shift" },
  rows: { type: "number", default: 3, min: 1, max: 10, step: 1 },
  disabled: { type: "boolean", default: false },
} as const;

const textarea: Story = {
  id: "textarea",
  name: "Textarea",
  group: "Inputs",
  description: "A multi-line text field.",
  controls: textareaControls,
  Preview: ({ args }) => (
    <StyledTextarea
      placeholder={String(args.placeholder)}
      rows={Number(args.rows)}
      disabled={Boolean(args.disabled)}
    />
  ),
  code: (args) => jsx("Textarea", args, textareaControls),
};

const numberControls = {
  min: { type: "number", default: 0, min: -100, max: 100, step: 1 },
  max: { type: "number", default: 12, min: 1, max: 1000, step: 1 },
  maxDecimals: { type: "number", default: 0, min: 0, max: 4, step: 1 },
  disabled: { type: "boolean", default: false },
} as const;

const numberInput: Story = {
  id: "number-input",
  name: "NumberInput",
  group: "Inputs",
  description: "A number field that never holds `1e20` or silently rounds. Tenure in months, here.",
  controls: numberControls,
  Preview: function Preview({ args }) {
    const [value, setValue] = useState<number | null>(6);
    return (
      <StyledNumberInput
        value={value}
        onValueChange={setValue}
        min={Number(args.min)}
        max={Number(args.max)}
        maxDecimals={Number(args.maxDecimals)}
        disabled={Boolean(args.disabled)}
      />
    );
  },
  code: (args) =>
    jsx("NumberInput", args, numberControls, {
      extra: ["value={value}", "onValueChange={setValue}"],
    }),
};

const moneyInputControls = {
  symbol: { type: "text", default: "₹" },
  disabled: { type: "boolean", default: false },
} as const;

const moneyInput: Story = {
  id: "money-input",
  name: "MoneyInput",
  group: "Inputs",
  description: "An amount in rupees: at most two decimals, never negative, never altered while you type.",
  controls: moneyInputControls,
  Preview: function Preview({ args }) {
    const [value, setValue] = useState<number | null>(1512.34);
    return (
      <StyledMoneyInput
        value={value}
        onValueChange={setValue}
        symbol={String(args.symbol)}
        disabled={Boolean(args.disabled)}
      />
    );
  },
  code: (args) =>
    jsx("MoneyInput", args, moneyInputControls, {
      extra: ["value={amount}", "onValueChange={setAmount}"],
    }),
};

const checkboxControls = {
  children: { type: "text", default: "Mark as paid" },
  size: { type: "select", options: ["md", "sm", "lg"], default: "md" },
  indeterminate: { type: "boolean", default: false },
  disabled: { type: "boolean", default: false },
  hint: { type: "text", default: "" },
  error: { type: "text", default: "" },
  hiddenLabel: { type: "boolean", default: false },
  readOnly: { type: "boolean", default: false },
} as const;

const checkbox: Story = {
  id: "checkbox",
  name: "Checkbox",
  group: "Inputs",
  description: "A yes/no choice with a label, an optional hint or error. `CheckboxGroup` keeps a set of them.",
  controls: checkboxControls,
  Preview: function Preview({ args }) {
    const [checked, setChecked] = useState(true);
    return (
      <Checkbox
        checked={checked}
        onCheckedChange={setChecked}
        size={args.size as "md"}
        indeterminate={Boolean(args.indeterminate)}
        disabled={Boolean(args.disabled)}
        hint={args.hint ? String(args.hint) : undefined}
        error={args.error ? String(args.error) : undefined}
        hiddenLabel={Boolean(args.hiddenLabel)}
        readOnly={Boolean(args.readOnly)}
      >
        {String(args.children)}
      </Checkbox>
    );
  },
  Examples: () => (
    <CheckboxGroup
      label="Documents received"
      showLabel
      hint="Tick everything in the folder"
      orientation="horizontal"
      defaultValue={["rc"]}
      items={[
        { value: "rc", label: "RC" },
        { value: "fc", label: "FC", hint: "Fitness certificate" },
        { value: "ins", label: "Insurance" },
        { value: "permit", label: "Permit", disabled: true },
      ]}
    />
  ),
  code: (args) =>
    jsx("Checkbox", args, checkboxControls, {
      children: "children",
      extra: ["checked={checked}", "onCheckedChange={setChecked}"],
    }),
};

const switchControls = {
  size: { type: "select", options: ["md", "sm"], default: "md" },
  disabled: { type: "boolean", default: false },
} as const;

const switchStory: Story = {
  id: "switch",
  name: "Switch",
  group: "Inputs",
  description: "An on/off setting that takes effect straight away.",
  controls: switchControls,
  Preview: function Preview({ args }) {
    const [on, setOn] = useState(true);
    return (
      <Row3 forwardedAs="label">
        <Switch
          checked={on}
          onCheckedChange={setOn}
          size={args.size as "md"}
          disabled={Boolean(args.disabled)}
          aria-label="Active"
        />
        Active
      </Row3>
    );
  },
  code: (args) =>
    jsx("Switch", args, switchControls, {
      extra: ["checked={on}", "onCheckedChange={setOn}"],
    }),
};

const selectStory: Story = {
  id: "select",
  name: "Select",
  group: "Inputs",
  description: "Pick one from a short list. The trigger takes `fieldSize`, `icon` and `loading`; the list takes `maxHeight`.",
  controls: {
    fieldSize: { type: "select", options: ["default", "sm", "lg"], default: "default" },
    icon: { type: "boolean", default: false },
    loading: { type: "boolean", default: false },
    invalid: { type: "boolean", default: false },
    disabled: { type: "boolean", default: false },
  },
  Preview: function Preview({ args }) {
    const [value, setValue] = useState(VEHICLES[0].value);
    return (
      <Select value={value} onValueChange={setValue} disabled={Boolean(args.disabled)}>
        <StyledSelectTrigger
          fieldSize={args.fieldSize as "default"}
          icon={args.icon ? <TruckIcon size={16} /> : undefined}
          loading={Boolean(args.loading)}
          aria-invalid={args.invalid ? true : undefined}
        >
          <SelectValue />
        </StyledSelectTrigger>
        <SelectContent>
          {VEHICLES.map((v) => (
            <SelectItem key={v.value} value={v.value}>
              {v.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    );
  },
  code: (args) =>
    `<Select value={value} onValueChange={setValue}>\n  <SelectTrigger${args.fieldSize !== "default" ? ` fieldSize="${args.fieldSize}"` : ""}${args.icon ? " icon={<TruckIcon size={16} />}" : ""}${args.loading ? " loading" : ""}>\n    <SelectValue />\n  </SelectTrigger>\n  <SelectContent>\n    <SelectItem value="TN-38-BX-4021">TN 38 BX 4021</SelectItem>\n  </SelectContent>\n</Select>`,
};

const formFieldControls = {
  label: { type: "text", default: "Opening balance" },
  hint: { type: "text", default: "What the client already owes" },
  error: { type: "text", default: "" },
  required: { type: "boolean", default: true },
} as const;

const formField: Story = {
  id: "form-field",
  name: "FormField",
  group: "Inputs",
  description: "A label, a control, a hint and an error, wired together for screen readers.",
  controls: formFieldControls,
  Preview: ({ args }) => (
    <Box2>
      <FormField
        label={String(args.label)}
        hint={args.hint ? String(args.hint) : undefined}
        error={args.error ? String(args.error) : undefined}
        required={Boolean(args.required)}
      >
        {(control) => <MoneyInput {...control} value={25000} onValueChange={() => {}} />}
      </FormField>
    </Box2>
  ),
  code: (args) =>
    jsx("FormField", args, formFieldControls, {
      always: ["label"],
      body: "{(control) => <Input {...control} />}",
    }),
};

// ───────────────────────── Pickers ─────────────────────────

const datePicker: Story = {
  id: "date-picker",
  name: "DatePicker",
  group: "Pickers",
  description: "A date as `YYYY-MM-DD`. It never reads the clock, so you pass `today` (in India time).",
  controls: {
    clearable: { type: "boolean", default: false },
    invalid: { type: "boolean", default: false },
    weekStartsOn: { type: "select", options: ["0", "1"], default: "1" },
    disabled: { type: "boolean", default: false },
  },
  wide: true,
  Preview: function Preview({ args }) {
    const today = todayInIndia();
    const [value, setValue] = useState<string | null>(today);
    return (
      <DatePicker
        value={value}
        onValueChange={setValue}
        today={today}
        max={today}
        clearable={Boolean(args.clearable)}
        invalid={Boolean(args.invalid)}
        weekStartsOn={args.weekStartsOn === "0" ? 0 : 1}
        disabled={Boolean(args.disabled)}
      />
    );
  },
  code: (args) =>
    `<DatePicker\n  value={date}\n  onValueChange={setDate}\n  today={todayInIndia()}${args.clearable ? "\n  clearable" : ""}${args.invalid ? "\n  invalid" : ""}${args.weekStartsOn === "0" ? "\n  weekStartsOn={0}" : ""}\n/>`,
};

const monthPicker: Story = {
  id: "month-picker",
  name: "MonthPicker",
  group: "Pickers",
  description: "A month as `YYYY-MM`. Salaries and attendance use it.",
  controls: {
    clearable: { type: "boolean", default: false },
    disabled: { type: "boolean", default: false },
  },
  wide: true,
  Preview: function Preview({ args }) {
    const current = todayInIndia().slice(0, 7);
    const [value, setValue] = useState<string | null>(current);
    return (
      <MonthPicker
        value={value}
        onValueChange={setValue}
        currentMonth={current}
        max={current}
        clearable={Boolean(args.clearable)}
        disabled={Boolean(args.disabled)}
      />
    );
  },
  code: (args) =>
    `<MonthPicker\n  value={month}\n  onValueChange={setMonth}\n  currentMonth={currentMonth}${args.clearable ? "\n  clearable" : ""}\n/>`,
};

const segmentedControl: Story = {
  id: "segmented-control",
  phone: true,
  name: "SegmentedControl",
  group: "Pickers",
  description: "Pick one of a few views. Chips on phones. Segments take a count, an icon and `disabled`.",
  controls: {
    size: { type: "select", options: ["default", "sm", "lg"], default: "default" },
    fullWidth: { type: "boolean", default: false },
    icons: { type: "boolean", default: false },
    disableOne: { type: "boolean", default: false },
    disabled: { type: "boolean", default: false },
  },
  Preview: function Preview({ args }) {
    const [value, setValue] = useState("all");
    return (
      <Box2>
        <SegmentedControl
          value={value}
          onValueChange={setValue}
          size={args.size as "default"}
          fullWidth={Boolean(args.fullWidth)}
          disabled={Boolean(args.disabled)}
          items={[
            { key: "all", label: "All", count: 42, icon: args.icons ? <TruckIcon size={14} /> : undefined },
            { key: "active", label: "Active", count: 31 },
            { key: "closed", label: "Closed", count: 11, disabled: Boolean(args.disableOne) },
          ]}
        />
      </Box2>
    );
  },
  code: (args) =>
    `<SegmentedControl\n  value={value}\n  onValueChange={setValue}${args.size !== "default" ? `\n  size="${args.size}"` : ""}${args.fullWidth ? "\n  fullWidth" : ""}${args.divider ? "" : "\n  divider={false}"}\n  items={[{ key: "all", label: "All", count: 42 }, …]}\n/>`,
};

// ───────────────────────── Feedback ─────────────────────────

const alertControls = {
  tone: { type: "select", options: TONES, default: "info" },
  title: { type: "text", default: "Insurance expires in 9 days" },
  children: {
    type: "text",
    default: "TN 38 BX 4021 needs a renewal before it can run.",
  },
  size: { type: "select", options: ["default", "sm"], default: "default" },
  withActions: { type: "boolean", default: false },
  actionsPosition: { type: "select", options: ["right", "bottom"], default: "right" },
  verticalAlign: { type: "select", options: ["top", "middle"], default: "top" },
} as const;

const alert: Story = {
  id: "alert",
  name: "Alert",
  group: "Feedback",
  description: "An inline message about something on the page.",
  controls: alertControls,
  Preview: ({ args }) => (
    <Alert
      tone={args.tone as "info"}
      title={args.title ? String(args.title) : undefined}
      size={args.size as "default"}
      actionsPosition={args.actionsPosition as "right"}
      verticalAlign={args.verticalAlign as "top"}
      action={
        args.withActions ? (
          <Button size="sm" variant="outline">
            Renew
          </Button>
        ) : undefined
      }
    >
      {String(args.children)}
    </Alert>
  ),
  Examples: () => (
    <Stack2>
      {TONES.map((tone) => (
        <Alert key={tone} tone={tone} title={tone}>
          One short sentence about what happened.
        </Alert>
      ))}
    </Stack2>
  ),
  code: (args) =>
    jsx("Alert", args, alertControls, {
      children: "children",
      skip: ["withActions"],
      extra: args.withActions ? ["action={<Button>Renew</Button>}"] : [],
    }),
};

const badgeControls = {
  children: { type: "text", default: "Active" },
  variant: { type: "select", options: BADGE_VARIANTS, default: "default" },
  dot: { type: "boolean", default: false },
} as const;

const badge: Story = {
  id: "badge",
  phone: true,
  name: "Badge",
  group: "Feedback",
  description: "A small status label.",
  controls: badgeControls,
  Preview: ({ args }) => (
    <Badge variant={args.variant as BadgeVariant} dot={Boolean(args.dot)}>
      {String(args.children)}
    </Badge>
  ),
  Examples: () => (
    <Row>
      {BADGE_VARIANTS.map((v) => (
        <Badge key={v} variant={v}>
          {v}
        </Badge>
      ))}
    </Row>
  ),
  code: (args) => jsx("Badge", args, badgeControls, { children: "children" }),
};

const chipControls = {
  children: { type: "text", default: "Overdue" },
  tone: { type: "select", options: TONES, default: "neutral" },
  variant: {
    type: "select",
    options: ["subtle", "outline", "solid"],
    default: "subtle",
  },
  size: { type: "select", options: ["md", "sm", "lg"], default: "md" },
  icon: { type: "boolean", default: false },
  trailingIcon: { type: "boolean", default: false },
  selected: { type: "boolean", default: false },
  removable: { type: "boolean", default: false },
} as const;

const chip: Story = {
  id: "chip",
  name: "Chip",
  group: "Feedback",
  description: "A filter or tag. Removable when it stands for an applied filter.",
  controls: chipControls,
  Preview: ({ args }) => (
    <Chip
      tone={args.tone as "neutral"}
      variant={args.variant as "subtle"}
      size={args.size as "md"}
      icon={args.icon ? <TruckIcon size={14} /> : undefined}
      trailingIcon={args.trailingIcon ? <ChevronDownIcon size={14} /> : undefined}
      selected={Boolean(args.selected)}
      onRemove={args.removable ? () => {} : undefined}
    >
      {String(args.children)}
    </Chip>
  ),
  code: (args) =>
    jsx("Chip", args, chipControls, {
      children: "children",
      skip: ["removable", "icon", "trailingIcon"],
      extra: [
        ...(args.icon ? ["icon={<TruckIcon size={14} />}"] : []),
        ...(args.trailingIcon ? ["trailingIcon={<ChevronDownIcon size={14} />}"] : []),
        ...(args.removable ? ["onRemove={clear}"] : []),
      ],
    }),
};

const avatar: Story = {
  id: "avatar",
  name: "Avatar",
  group: "Feedback",
  description: "Initials from a name, or a photo when there is one.",
  controls: {
    name: { type: "text", default: "Murugan Selvam" },
    size: { type: "select", options: ["sm", "md", "lg"], default: "md" },
  },
  Preview: ({ args }) => <Avatar name={String(args.name)} size={args.size as "md"} />,
  code: (args) => `<Avatar name="${args.name}"${args.size !== "md" ? ` size="${args.size}"` : ""} />`,
};

const spinnerControls = {
  size: { type: "select", options: SPINNER_SIZES, default: "md" },
  label: { type: "text", default: "Loading" },
} as const;

const spinner: Story = {
  id: "spinner",
  name: "Spinner",
  group: "Feedback",
  description: "Something is loading and it will be quick.",
  controls: spinnerControls,
  Preview: ({ args }) => <Spinner size={args.size as SpinnerSize} label={String(args.label)} />,
  Examples: () => (
    <Row>
      {SPINNER_SIZES.map((s) => (
        <Spinner key={s} size={s} />
      ))}
    </Row>
  ),
  code: (args) => jsx("Spinner", args, spinnerControls),
};

const numberPlate: Story = {
  id: "number-plate",
  name: "Number plate",
  group: "Data display",
  description: "A vehicle number drawn as its yellow plate, so a vehicle is recognised at a glance in a list. It never wraps or shortens. In a sentence or a table use `plateText` from `@ui/utils/spacedPlate`, which spaces the number the same way.",
  controls: {
    children: { type: "text", default: "TN 09 AB 1234" },
    size: { type: "select", options: ["sm", "lg"], default: "sm" },
  },
  Preview: ({ args }) => <NumberPlate size={args.size as "sm" | "lg"}>{String(args.children)}</NumberPlate>,
  Examples: () => (
    <Row>
      <NumberPlate>TN 09 AB 1234</NumberPlate>
      <NumberPlate size="lg">KA 05 MN 4421</NumberPlate>
    </Row>
  ),
  code: (args) => `<NumberPlate${args.size !== "sm" ? ` size="${args.size}"` : ""}>${args.children}</NumberPlate>`,
};

const refreshRail: Story = {
  id: "refresh-rail",
  name: "Refresh rail",
  group: "Feedback",
  description: "A 2px line under a list's tabs while it reloads with rows already on screen. The rows stay put; first loads use skeletons instead.",
  controls: {
    active: { type: "boolean", default: true },
  },
  Preview: ({ args }) => <RefreshRail active={Boolean(args.active)} />,
  code: (args) => `<RefreshRail active={${args.active}} />`,
};

const skeleton: Story = {
  id: "skeleton",
  name: "Skeleton",
  group: "Feedback",
  description: "The one loading block. Every page placeholder is built from it.",
  controls: {
    width: { type: "number", default: 240, min: 40, max: 480, step: 20 },
    height: { type: "number", default: 20, min: 8, max: 120, step: 4 },
    tone: { type: "select", options: ["default", "muted"], default: "default" },
  },
  Preview: ({ args }) => (
    <Skeleton width={Number(args.width)} height={Number(args.height)} tone={args.tone as "default"} />
  ),
  code: (args) =>
    `<Skeleton width={${args.width}} height={${args.height}}${args.tone !== "default" ? ` tone="${args.tone}"` : ""} />`,
};

function ToastTrigger({ args }: { args: Args }) {
  const { toast: show } = useToast();
  return (
    <Button
      variant="outline"
      onClick={() =>
        show({
          tone: args.tone as "success",
          title: String(args.title),
          description: String(args.description),
          duration: Number(args.duration),
          icon: args.withIcon ? <WalletIcon size={16} /> : undefined,
        })
      }
    >
      Show toast
    </Button>
  );
}

const toast: Story = {
  id: "toast",
  name: "Toast",
  group: "Feedback",
  description:
    "A message that appears and leaves by itself. Call `useToast()` anywhere under the provider; `position` and `maxVisible` are set on the provider.",
  controls: {
    tone: { type: "select", options: TONES, default: "success" },
    title: { type: "text", default: "Payment recorded" },
    description: { type: "text", default: "₹12,500 on loan LN-0042" },
    position: {
      type: "select",
      options: ["bottom-right", "bottom-center", "bottom-left", "top-right", "top-center", "top-left"],
      default: "bottom-right",
    },
    withIcon: { type: "boolean", default: false },
    duration: {
      type: "number",
      default: 4000,
      min: 1000,
      max: 10000,
      step: 1000,
    },
  },
  // Its own provider, so the position control can be tried.
  Preview: ({ args }) => (
    <ToastProvider position={args.position as ToastPosition}>
      <ToastTrigger args={args} />
    </ToastProvider>
  ),
  code: (args) =>
    `const { toast } = useToast();\n\ntoast({\n  tone: "${args.tone}",\n  title: "${args.title}",\n  description: "${args.description}",\n});`,
};

// ───────────────────────── Navigation ─────────────────────────

const accordionControls = {
  singleExpand: { type: "boolean", default: false },
  iconPosition: { type: "select", options: ["right", "left"], default: "right" },
  size: { type: "select", options: ["default", "sm", "lg"], default: "default" },
  bordered: { type: "boolean", default: true },
} as const;

const accordion: Story = {
  id: "accordion",
  name: "Accordion",
  group: "Navigation",
  description:
    "Sections that open and close by their headings. `singleExpand` keeps one open at a time. An item takes a `title`, `description`, `icon`, `trailing` and `disabled`, and can be controlled with `open` + `onOpenChange`.",
  controls: accordionControls,
  Preview: ({ args }) => (
    <Box2>
      <Accordion
        singleExpand={Boolean(args.singleExpand)}
        iconPosition={args.iconPosition as "right"}
        size={args.size as "default"}
        bordered={Boolean(args.bordered)}
      >
        <AccordionItem title="Documents" description="RC, insurance, FC" icon={<TruckIcon size={16} />} defaultOpen>
          Three documents are on file.
        </AccordionItem>
        <AccordionItem title="Payments" trailing={<Badge variant="warning-subtle">2 due</Badge>}>
          Two instalments are waiting.
        </AccordionItem>
        <AccordionItem title="Archived" disabled>
          Not available.
        </AccordionItem>
      </Accordion>
    </Box2>
  ),
  code: (args) =>
    jsx("Accordion", args, accordionControls, {
      always: ["bordered"],
      body: '<AccordionItem title="Documents" description="RC, insurance, FC">\n    …\n  </AccordionItem>',
    }),
};

const tabs: Story = {
  id: "tabs",
  name: "Tabs",
  group: "Navigation",
  description:
    "Underlined tabs that switch between panels; spread `tabPanelProps` on the panel. A tab takes `icon`, `trailingIcon`, `badge`, `badgeTone`, `disabled` and `href`. A strip too wide for its space scrolls. To filter a list use SegmentedControl.",
  controls: {
    size: { type: "select", options: ["default", "sm", "lg"], default: "default" },
    fullWidth: { type: "boolean", default: false },
    icons: { type: "boolean", default: false },
    divider: { type: "boolean", default: true },
  },
  Preview: function Preview({ args }) {
    const [value, setValue] = useState("details");
    return (
      <Box2>
        <Tabs
          value={value}
          onValueChange={setValue}
          size={args.size as "default"}
          fullWidth={Boolean(args.fullWidth)}
          divider={Boolean(args.divider)}
          items={[
            { key: "details", label: "Details", icon: args.icons ? <TruckIcon size={14} /> : undefined },
            { key: "schedule", label: "Schedule", badge: "12" },
            { key: "overdue", label: "Overdue", badge: "3", badgeTone: "danger" },
            { key: "payments", label: "Payments", trailingIcon: args.icons ? <ChevronDownIcon size={14} /> : undefined },
            { key: "documents", label: "Documents", disabled: true },
          ]}
        />
      </Box2>
    );
  },
  code: (args) =>
    `<Tabs\n  value={tab}\n  onValueChange={setTab}${args.size !== "default" ? `\n  size="${args.size}"` : ""}${args.fullWidth ? "\n  fullWidth" : ""}\n  items={[{ key: "details", label: "Details" }, …]}\n/>`,
};

const pagination: Story = {
  id: "pagination",
  name: "Pagination",
  group: "Navigation",
  description: "Page and page size for a list. The page count comes from the server's total.",
  controls: {
    totalCount: { type: "number", default: 248, min: 0, max: 5000, step: 10 },
    visiblePages: { type: "number", default: 7, min: 7, max: 13, step: 1 },
    showFirstAndLast: { type: "boolean", default: false },
    showPageSize: { type: "boolean", default: true },
    showPageStatus: { type: "boolean", default: true },
    loading: { type: "boolean", default: false },
  },
  wide: true,
  Preview: function Preview({ args }) {
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    return (
      <Box3>
        <Pagination
          page={page}
          pageSize={pageSize}
          totalCount={Number(args.totalCount)}
          onPageChange={setPage}
          onPageSizeChange={(size) => {
            setPageSize(size);
            setPage(1);
          }}
          loading={Boolean(args.loading)}
          visiblePages={Number(args.visiblePages)}
          showFirstAndLast={Boolean(args.showFirstAndLast)}
          showPageSize={Boolean(args.showPageSize)}
          showPageStatus={Boolean(args.showPageStatus)}
        />
      </Box3>
    );
  },
  code: (args) =>
    `<Pagination\n  page={page}\n  pageSize={pageSize}\n  totalCount={${args.totalCount}}\n  onPageChange={setPage}\n  onPageSizeChange={setPageSize}${Number(args.visiblePages) !== 7 ? `\n  visiblePages={${args.visiblePages}}` : ""}${args.showFirstAndLast ? "\n  showFirstAndLast" : ""}${args.showPageSize ? "" : "\n  showPageSize={false}"}${args.showPageStatus ? "" : "\n  showPageStatus={false}"}\n/>`,
};

// ───────────────────────── Overlays ─────────────────────────

const confirmControls = {
  title: { type: "text", default: "Delete this vehicle?" },
  description: {
    type: "text",
    default: "This can't be undone. Its documents are removed too.",
  },
  confirmText: { type: "text", default: "Delete" },
  facts: { type: "boolean", default: true },
  isLoading: { type: "boolean", default: false },
} as const;

const confirmModal: Story = {
  id: "confirm-modal",
  name: "ConfirmModal",
  group: "Overlays",
  description: "A yes/no question before something that can't be undone.",
  controls: confirmControls,
  Preview: function Preview({ args }) {
    const [open, setOpen] = useState(false);
    return (
      <>
        <Button variant="destructive" onClick={() => setOpen(true)}>
          Delete vehicle
        </Button>
        <ConfirmModal
          isOpen={open}
          onClose={() => setOpen(false)}
          onConfirm={() => setOpen(false)}
          title={String(args.title)}
          description={String(args.description)}
          confirmText={String(args.confirmText)}
          facts={args.facts ? [{ label: "Vehicle", value: "TS 09 UD 0456" }, { label: "Papers", value: "6 files" }] : undefined}
          isLoading={Boolean(args.isLoading)}
        />
      </>
    );
  },
  code: ({ facts, ...args }) =>
    jsx("ConfirmModal", args, confirmControls, {
      always: ["title", "description"],
      extra: ["isOpen={open}", "onClose={close}", "onConfirm={remove}", ...(facts ? ['facts={[{ label: "Vehicle", value: plate }]}'] : [])],
    }),
};

// ───────────────────────── Data display ─────────────────────────

const money: Story = {
  id: "money",
  name: "Money",
  group: "Data display",
  description: "A rupee figure in one format, with tabular digits. Paise show only when asked.",
  controls: {
    value: {
      type: "number",
      default: 1250000.5,
      min: -10000000,
      max: 100000000,
      step: 500,
    },
    precise: { type: "boolean", default: false },
    tone: {
      type: "select",
      options: ["neutral", "positive", "negative"],
      default: "neutral",
    },
  },
  Preview: ({ args }) => (
    <Text2>
      <Money value={Number(args.value)} precise={Boolean(args.precise)} tone={args.tone as "neutral"} />
    </Text2>
  ),
  code: (args) =>
    `<Money value={${args.value}}${args.precise ? " precise" : ""}${args.tone !== "neutral" ? ` tone="${args.tone}"` : ""} />`,
};

const statCard: Story = {
  id: "stat-card",
  name: "StatCard",
  group: "Data display",
  description: "One number with its label. A tile in the summary strip on phones.",
  controls: {
    title: { type: "text", default: "Overdue EMIs" },
    value: { type: "text", default: "₹1,84,500" },
    subtext: { type: "text", default: "7 loans · 3 more than last month" },
    tone: {
      type: "select",
      options: ["neutral", "positive", "warning", "critical"],
      default: "critical",
    },
  },
  Preview: ({ args }) => (
    <Box2>
      <StatCard
        title={String(args.title)}
        value={String(args.value)}
        subtext={String(args.subtext)}
        tone={args.tone as "neutral"}
        icon={<TruckIcon size={20} />}
      />
    </Box2>
  ),
  code: (args) =>
    `<StatCard\n  title="${args.title}"\n  value="${args.value}"\n  subtext="${args.subtext}"${args.tone !== "neutral" ? `\n  tone="${args.tone}"` : ""}\n  icon={<TruckIcon />}\n/>`,
};

const card: Story = {
  id: "card",
  name: "Card",
  group: "Data display",
  description: "A raised surface with a header, content and footer.",
  controls: {
    title: { type: "text", default: "TN 38 BX 4021" },
    description: {
      type: "text",
      default: "Tipper · Insurance valid till 14 Mar 2027",
    },
  },
  Preview: ({ args }) => (
    <StyledCard>
      <CardHeader>
        <CardTitle>{String(args.title)}</CardTitle>
        <CardDescription>{String(args.description)}</CardDescription>
      </CardHeader>
      <CardContent>
        <Paragraph2>Last diesel fill-up 120 L on 18 Nov.</Paragraph2>
      </CardContent>
    </StyledCard>
  ),
  code: (args) =>
    `<Card>\n  <CardHeader>\n    <CardTitle>${args.title}</CardTitle>\n    <CardDescription>${args.description}</CardDescription>\n  </CardHeader>\n  <CardContent>…</CardContent>\n</Card>`,
};

const emptyState: Story = {
  id: "empty-state",
  name: "EmptyState",
  group: "Data display",
  description: "What a list shows when there is nothing in it yet.",
  controls: {
    title: { type: "text", default: "No vehicles yet" },
    description: {
      type: "text",
      default: "Add the first vehicle to start tracking its documents.",
    },
    actionLabel: { type: "text", default: "Add vehicle" },
  },
  Preview: ({ args }) => (
    <EmptyState
      icon={TruckIcon}
      title={String(args.title)}
      description={args.description ? String(args.description) : undefined}
      actionLabel={args.actionLabel ? String(args.actionLabel) : undefined}
      onAction={() => {}}
    />
  ),
  code: (args) =>
    `<EmptyState\n  icon={TruckIcon}\n  title="${args.title}"\n  description="${args.description}"\n  actionLabel="${args.actionLabel}"\n  onAction={openForm}\n/>`,
};

// ───────────────────────── More components ─────────────────────────

const label: Story = {
  id: "label",
  name: "Label",
  group: "Inputs",
  description: "The text that names a field. Use `FormField` when you also need a hint or an error.",
  controls: { children: { type: "text", default: "Vehicle number" } },
  Preview: ({ args }) => (
    <Stack3>
      <Label htmlFor="gallery-label-demo">{String(args.children)}</Label>
      <Input id="gallery-label-demo" placeholder="TN 38 BX 4021" />
    </Stack3>
  ),
  code: (args) => `<Label htmlFor="vehicle">${args.children}</Label>\n<Input id="vehicle" />`,
};

const comboboxControls = {
  placeholder: { type: "text", default: "Search vehicles" },
  fieldSize: { type: "select", options: ["default", "sm", "lg"], default: "default" },
  highlightMatches: { type: "boolean", default: false },
  grouped: { type: "boolean", default: false },
  withDescriptions: { type: "boolean", default: false },
  disableRetired: { type: "boolean", default: false },
  minChars: { type: "number", default: 0, min: 0, max: 3, step: 1 },
  maxOptions: { type: "number", default: 0, min: 0, max: 5, step: 1 },
  openOnFocus: { type: "boolean", default: true },
  matchLabelOnly: { type: "boolean", default: false },
  serverSearch: { type: "boolean", default: false },
  clearable: { type: "boolean", default: true },
  invalid: { type: "boolean", default: false },
  disabled: { type: "boolean", default: false },
} as const;

/** A fleet with types and models, so grouping, keywords and disabled rows have something to show. */
const FLEET_PICKER = [
  { value: "TN-38-BX-4021", label: "TN 38 BX 4021", kind: "Tipper", model: "Tata Signa", retired: false },
  { value: "TN-38-CD-1187", label: "TN 38 CD 1187", kind: "Bus", model: "Ashok Leyland Viking", retired: true },
  { value: "KA-01-AB-7733", label: "KA 01 AB 7733", kind: "Trailer", model: "BharatBenz 4023", retired: false },
  { value: "TN-37-EF-2290", label: "TN 37 EF 2290", kind: "Tipper", model: "Tata Prima", retired: false },
  { value: "TN-38-GH-5512", label: "TN 38 GH 5512", kind: "Bus", model: "Eicher Skyline", retired: false },
  { value: "TN-66-JK-0408", label: "TN 66 JK 0408", kind: "Trailer", model: "Ashok Leyland 4825", retired: false },
];
type FleetVehicle = (typeof FLEET_PICKER)[number];

const combobox: Story = {
  id: "combobox",
  name: "Combobox",
  group: "Inputs",
  description:
    "A searchable pick-one (a typeahead), for lists too long for a Select. Searches label and keywords; can group, disable, cap and highlight options, wait for `minChars`, or hand the search to the server with `onSearch` + `filter={false}` + `loading`.",
  controls: comboboxControls,
  Preview: function Preview({ args }) {
    const [value, setValue] = useState("");
    // A fake server: answers 600 ms after typing stops.
    const [found, setFound] = useState(FLEET_PICKER);
    const [searching, setSearching] = useState(false);
    const search = (query: string) => {
      setSearching(true);
      window.setTimeout(() => {
        const q = query.toLowerCase().replace(/\s+/g, "");
        setFound(FLEET_PICKER.filter((v) => (v.label + v.model).toLowerCase().replace(/\s+/g, "").includes(q)));
        setSearching(false);
      }, 600);
    };
    const server = Boolean(args.serverSearch);
    return (
      <Box2>
        <Combobox<FleetVehicle>
          options={server ? found : FLEET_PICKER}
          value={value}
          onValueChange={setValue}
          getOptionLabel={(v) => v.label}
          getOptionValue={(v) => v.value}
          getOptionKeywords={(v) => [v.model, v.kind]}
          getOptionDescription={args.withDescriptions ? (v) => `${v.kind} · ${v.model}` : undefined}
          getOptionGroup={args.grouped ? (v) => v.kind : undefined}
          getOptionDisabled={args.disableRetired ? (v) => v.retired : undefined}
          fieldSize={args.fieldSize as "default"}
          highlightMatches={Boolean(args.highlightMatches)}
          minChars={Number(args.minChars)}
          maxOptions={Number(args.maxOptions) || undefined}
          openOnFocus={Boolean(args.openOnFocus)}
          matchLabelOnly={Boolean(args.matchLabelOnly)}
          filter={server ? false : true}
          onSearch={server ? search : undefined}
          loading={server && searching}
          placeholder={String(args.placeholder)}
          clearable={Boolean(args.clearable)}
          invalid={Boolean(args.invalid)}
          disabled={Boolean(args.disabled)}
        />
      </Box2>
    );
  },
  code: (args) => {
    const lines = [
      "options={vehicles}",
      "value={vehicleId}",
      "onValueChange={setVehicleId}",
      "getOptionLabel={(v) => v.label}",
      "getOptionValue={(v) => v.id}",
      "getOptionKeywords={(v) => [v.model]}",
    ];
    if (args.withDescriptions) lines.push("getOptionDescription={(v) => `${v.kind} · ${v.model}`}");
    if (args.grouped) lines.push("getOptionGroup={(v) => v.kind}");
    if (args.disableRetired) lines.push("getOptionDisabled={(v) => v.retired}");
    if (args.fieldSize !== "default") lines.push(`fieldSize="${args.fieldSize}"`);
    if (args.highlightMatches) lines.push("highlightMatches");
    if (Number(args.minChars)) lines.push(`minChars={${args.minChars}}`);
    if (Number(args.maxOptions)) lines.push(`maxOptions={${args.maxOptions}}`);
    if (!args.openOnFocus) lines.push("openOnFocus={false}");
    if (args.matchLabelOnly) lines.push("matchLabelOnly");
    if (args.serverSearch) lines.push("filter={false}", "onSearch={fetchVehicles}", "loading={searching}");
    if (args.placeholder !== "Search vehicles") lines.push(`placeholder="${args.placeholder}"`);
    if (!args.clearable) lines.push("clearable={false}");
    if (args.invalid) lines.push("invalid");
    if (args.disabled) lines.push("disabled");
    return `<Combobox\n  ${lines.join("\n  ")}\n/>`;
  },
};

const loadingOverlay: Story = {
  id: "loading-overlay",
  name: "LoadingOverlay",
  group: "Feedback",
  description: "Covers a form or card while it saves, so it can't be clicked twice.",
  controls: {
    busy: { type: "boolean", default: true },
    label: { type: "text", default: "Saving" },
  },
  Preview: ({ args }) => (
    <LoadingOverlay busy={Boolean(args.busy)} label={String(args.label)}>
      <StyledCard2>
        <CardHeader>
          <CardTitle>Record payment</CardTitle>
          <CardDescription>LN-0042 · EMI 7 of 24</CardDescription>
        </CardHeader>
        <CardContent>
          <MoneyInput value={12500} onValueChange={() => {}} />
        </CardContent>
      </StyledCard2>
    </LoadingOverlay>
  ),
  code: (args) =>
    `<LoadingOverlay busy={${args.busy ? "saving" : "false"}} label="${args.label}">\n  …the form…\n</LoadingOverlay>`,
};

const modal: Story = {
  id: "modal",
  name: "Modal",
  group: "Overlays",
  description: "A dialog for a form or a detail view. A bottom sheet on phones.",
  controls: {
    title: { type: "text", default: "Add vehicle" },
    description: {
      type: "text",
      default: "The number plate is how drivers find it.",
    },
    placement: { type: "select", options: ["center", "right", "left"], default: "center" },
    disableBackdropClose: { type: "boolean", default: false },
    disableEscapeClose: { type: "boolean", default: false },
  },
  Preview: function Preview({ args }) {
    const [open, setOpen] = useState(false);
    return (
      <>
        <Button onClick={() => setOpen(true)}>Open modal</Button>
        <Modal
          open={open}
          onOpenChange={setOpen}
          placement={args.placement as "center"}
          disableBackdropClose={Boolean(args.disableBackdropClose)}
          disableEscapeClose={Boolean(args.disableEscapeClose)}
        >
          <ModalContent>
            <ModalHeader>
              <ModalTitle>{String(args.title)}</ModalTitle>
              <ModalDescription>{String(args.description)}</ModalDescription>
            </ModalHeader>
            <ModalBody>
              <FormField label="Vehicle number" required>
                {(control) => <Input {...control} placeholder="TN 38 BX 4021" />}
              </FormField>
            </ModalBody>
            <ModalFooter>
              <Button variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button onClick={() => setOpen(false)}>Save</Button>
            </ModalFooter>
          </ModalContent>
        </Modal>
      </>
    );
  },
  code: (args) =>
    `<Modal open={open} onOpenChange={setOpen}${args.placement !== "center" ? `\n  placement="${args.placement}"` : ""}${args.disableBackdropClose ? "\n  disableBackdropClose" : ""}${args.disableEscapeClose ? "\n  disableEscapeClose" : ""}>\n  <ModalContent>\n    <ModalHeader>\n      <ModalTitle>${args.title}</ModalTitle>\n      <ModalDescription>${args.description}</ModalDescription>\n    </ModalHeader>\n    <ModalBody>…</ModalBody>\n    <ModalFooter>…</ModalFooter>\n  </ModalContent>\n</Modal>`,
};

const bottomSheet: Story = {
  id: "bottom-sheet",
  phone: true,
  name: "BottomSheet",
  group: "Overlays",
  description: "A panel that rises from the bottom edge. Menus and filters use it on phones.",
  controls: { title: { type: "text", default: "Filters" } },
  Preview: function Preview({ args }) {
    const [open, setOpen] = useState(false);
    return (
      <>
        <Button variant="outline" onClick={() => setOpen(true)}>
          Open sheet
        </Button>
        <BottomSheet open={open} onClose={() => setOpen(false)} title={String(args.title)}>
          <Stack4>
            <Label htmlFor="gallery-sheet-status">Status</Label>
            <Input id="gallery-sheet-status" placeholder="Active" />
            <Button onClick={() => setOpen(false)}>Apply</Button>
          </Stack4>
        </BottomSheet>
      </>
    );
  },
  code: (args) => `<BottomSheet open={open} onClose={close} title="${args.title}">\n  …\n</BottomSheet>`,
};

interface LoanRow {
  id: number;
  borrower: string;
  vehicle: string;
  emi: number;
  status: "Active" | "Overdue" | "Closed";
}

const LOANS: LoanRow[] = [
  {
    id: 1,
    borrower: "Murugan Selvam",
    vehicle: "TN 38 BX 4021",
    emi: 42500,
    status: "Active",
  },
  {
    id: 2,
    borrower: "Kavitha Raman",
    vehicle: "TN 38 CD 1187",
    emi: 38200,
    status: "Overdue",
  },
  {
    id: 3,
    borrower: "Anbu Logistics",
    vehicle: "KA 01 AB 7733",
    emi: 61800,
    status: "Active",
  },
  {
    id: 4,
    borrower: "R. Palani",
    vehicle: "TN 66 AA 0912",
    emi: 27400,
    status: "Closed",
  },
];

const LOAN_COLUMNS: ColumnDef<LoanRow>[] = [
  {
    key: "borrower",
    header: "Borrower",
    minWidth: "9rem",
    sortable: true,
    mobile: "title",
    cell: (r) => r.borrower,
  },
  {
    key: "vehicle",
    header: "Vehicle",
    minWidth: "9rem",
    mobile: "subtitle",
    cell: (r) => r.vehicle,
  },
  {
    key: "emi",
    header: "EMI",
    align: "right",
    mobile: "trailing",
    cell: (r) => <Money value={r.emi} />,
  },
  {
    key: "status",
    header: "Status",
    mobile: "field",
    cell: (r) => (
      <Badge
        variant={r.status === "Overdue" ? "destructive-subtle" : r.status === "Closed" ? "secondary" : "success-subtle"}
      >
        {r.status}
      </Badge>
    ),
  },
];

const dataTable: Story = {
  id: "data-table",
  name: "DataTable",
  group: "Data display",
  description: "A sortable table that becomes a list of cards on phones.",
  controls: {
    loading: { type: "boolean", default: false },
    empty: { type: "boolean", default: false },
    striped: { type: "boolean", default: false },
    dense: { type: "boolean", default: false },
    rowActions: { type: "boolean", default: true },
  },
  wide: true,
  Preview: function Preview({ args }) {
    const [sort, setSort] = useState<{
      key: string;
      direction: "asc" | "desc";
    }>({ key: "borrower", direction: "asc" });
    const rows = args.empty
      ? []
      : [...LOANS].sort((a, b) => (sort.direction === "asc" ? 1 : -1) * a.borrower.localeCompare(b.borrower));
    return (
      <Box3>
        <DataTable
          columns={LOAN_COLUMNS}
          data={rows}
          rowKey={(r) => r.id}
          loading={Boolean(args.loading)}
          emptyMessage="No loans match these filters"
          striped={Boolean(args.striped)}
          dense={Boolean(args.dense)}
          sortState={sort}
          onSort={(key, direction) => setSort({ key, direction })}
          rowActions={
            args.rowActions
              ? [
                  {
                    key: "pay",
                    label: "Record payment",
                    icon: <WalletIcon size={16} />,
                    onClick: () => {},
                  },
                  {
                    key: "edit",
                    label: "Edit",
                    icon: <PencilIcon size={16} />,
                    onClick: () => {},
                  },
                ]
              : undefined
          }
        />
      </Box3>
    );
  },
  code: (args) =>
    `<DataTable\n  columns={columns}\n  data={loans}\n  rowKey={(r) => r.id}${args.loading ? "\n  loading" : ""}${args.striped ? "\n  striped" : ""}${args.dense ? "\n  dense" : ""}${args.rowActions ? '\n  rowActions={[{ key: "pay", label: "Record payment", onClick }]}' : ""}\n/>`,
};

interface FleetRow {
  id: number;
  vehicle: string;
  city: string;
  status: "Active" | "Idle" | "Service";
  driver: string;
  km: number;
  litres: number;
}

const FLEET_CITIES = ["Chennai", "Penukonda", "Hosur", "Bengaluru"] as const;
const FLEET_STATUSES = ["Active", "Idle", "Service"] as const;
const FLEET: FleetRow[] = Array.from({ length: 27 }, (_, i) => ({
  id: i + 1,
  vehicle: `AP-39-TX-${String(1000 + i * 7)}`,
  city: FLEET_CITIES[i % FLEET_CITIES.length],
  status: FLEET_STATUSES[(i * 5) % FLEET_STATUSES.length],
  driver: ["Ravi", "Suresh", "Kumar", "Anil", "Mohan"][i % 5],
  km: 1200 + ((i * 937) % 9000),
  litres: 180 + ((i * 53) % 700),
}));

const STATUS_VARIANT: Record<FleetRow["status"], BadgeVariant> = {
  Active: "success-subtle",
  Idle: "secondary",
  Service: "warning-subtle",
};

const enterpriseTable: Story = {
  id: "enterprise-table",
  name: "EnterpriseTable",
  group: "Data display",
  description:
    "A data grid for working tables: sorting, filters, selection with a bulk bar, expandable rows, pinned columns, resizing, column menu, row and column reordering, inline editing, a footer and pagination. Built on TanStack Table's state logic with our own markup and styles.",
  controls: {
    selection: { type: "select", options: ["none", "single", "multi"], default: "multi" },
    pagination: { type: "boolean", default: true },
    stickyHeader: { type: "boolean", default: true },
    striped: { type: "boolean", default: false },
    dense: { type: "boolean", default: false },
    resizable: { type: "boolean", default: true },
    reorderableColumns: { type: "boolean", default: false },
    reorderableRows: { type: "boolean", default: false },
    expandable: { type: "boolean", default: true },
    editable: { type: "boolean", default: true },
    footer: { type: "boolean", default: true },
    loading: { type: "boolean", default: false },
    empty: { type: "boolean", default: false },
  },
  wide: true,
  Preview: function Preview({ args }) {
    const [rows, setRows] = useState(FLEET);
    const edit = (id: number, patch: Partial<FleetRow>) =>
      setRows((current) => current.map((r) => (r.id === id ? { ...r, ...patch } : r)));
    const columns: EnterpriseColumn<FleetRow>[] = [
      { id: "vehicle", header: "Vehicle", accessor: "vehicle", pin: "left", size: 170 },
      { id: "city", header: "City", accessor: "city", filter: { type: "text", placeholder: "City contains…" } },
      {
        id: "status",
        header: "Status",
        accessor: "status",
        size: 130,
        filter: { type: "select", options: FLEET_STATUSES.map((v) => ({ value: v, label: v })) },
        cell: ({ value }) => <Badge variant={STATUS_VARIANT[value as FleetRow["status"]]}>{String(value)}</Badge>,
      },
      {
        id: "driver",
        header: "Driver",
        accessor: "driver",
        editable: args.editable
          ? {
              type: "text",
              validate: (v) => (String(v).trim().length < 2 ? "Enter at least 2 letters" : undefined),
              onCommit: (row, value) => edit(row.id, { driver: String(value) }),
            }
          : undefined,
      },
      {
        id: "km",
        header: "Distance (km)",
        accessor: "km",
        align: "right",
        tabular: true,
        description: "Odometer distance this month",
        editable: args.editable ? { type: "number", onCommit: (row, value) => edit(row.id, { km: Number(value) }) } : undefined,
        footer: args.footer ? (all) => `${all.reduce((sum, r) => sum + r.km, 0).toLocaleString("en-IN")} km` : undefined,
      },
      {
        id: "litres",
        header: "Diesel (L)",
        accessor: "litres",
        align: "right",
        tabular: true,
        pin: "right",
        size: 120,
        footer: args.footer ? (all) => `${all.reduce((sum, r) => sum + r.litres, 0).toLocaleString("en-IN")} L` : undefined,
      },
    ];
    return (
      <Box3>
        <EnterpriseTable<FleetRow>
          caption="Fleet"
          data={args.empty ? [] : rows}
          columns={columns}
          loading={Boolean(args.loading)}
          selection={args.selection as "none" | "single" | "multi"}
          bulkActions={(selected, clear) => (
            <Button size="sm" variant="outline" onClick={clear}>
              {`Assign ${selected.length} to a trip`}
            </Button>
          )}
          renderExpanded={args.expandable ? (row) => <Text>{`${row.vehicle} has run ${row.km.toLocaleString("en-IN")} km on ${row.litres} litres this month.`}</Text> : undefined}
          pagination={args.pagination ? { pageSize: 10 } : undefined}
          stickyHeader={Boolean(args.stickyHeader)}
          stickyFooter={Boolean(args.stickyHeader)}
          height={args.pagination ? 440 : undefined}
          striped={Boolean(args.striped)}
          dense={Boolean(args.dense)}
          resizable={Boolean(args.resizable)}
          reorderableColumns={Boolean(args.reorderableColumns)}
          reorderableRows={Boolean(args.reorderableRows)}
          onRowReorder={(from, to) =>
            setRows((current) => {
              const next = [...current];
              const [moved] = next.splice(from, 1);
              next.splice(to, 0, moved);
              return next;
            })
          }
        />
      </Box3>
    );
  },
  code: (args) =>
    `<EnterpriseTable\n  caption="Fleet"\n  data={fleet}\n  columns={columns}${args.selection !== "none" ? `\n  selection="${args.selection}"\n  bulkActions={(rows, clear) => <Button onClick={clear}>Assign {rows.length}</Button>}` : ""}${args.pagination ? "\n  pagination={{ pageSize: 10 }}" : ""}${args.stickyHeader ? "\n  stickyHeader\n  height={440}" : ""}${args.striped ? "\n  striped" : ""}${args.dense ? "\n  dense" : ""}${args.resizable ? "\n  resizable" : ""}${args.reorderableColumns ? "\n  reorderableColumns" : ""}${args.reorderableRows ? "\n  reorderableRows\n  onRowReorder={(from, to) => setFleet(move(fleet, from, to))}" : ""}${args.expandable ? "\n  renderExpanded={(row) => <Details row={row} />}" : ""}${args.loading ? "\n  loading" : ""}\n/>\n\n// a column\n{ id: "driver", header: "Driver", accessor: "driver", editable: { type: "text", onCommit: save } }`,
};

const pageHeader: Story = {
  id: "page-header",
  name: "PageHeader",
  group: "Navigation",
  description: "The title row of a page: title, a line about it, and the one main action.",
  controls: {
    title: { type: "text", default: "Loans" },
    description: {
      type: "text",
      default: "EMIs, payments and what is overdue",
    },
    badge: { type: "text", default: "" },
    actionLabel: { type: "text", default: "New loan" },
  },
  wide: true,
  Preview: ({ args }) => (
    <Box3>
      <PageHeader
        title={String(args.title)}
        description={args.description ? String(args.description) : undefined}
        badge={args.badge ? <Badge variant="secondary">{String(args.badge)}</Badge> : undefined}
        primaryAction={
          args.actionLabel
            ? {
                label: String(args.actionLabel),
                onClick: () => {},
                icon: <PlusIcon size={16} />,
              }
            : undefined
        }
      />
    </Box3>
  ),
  code: (args) =>
    `<PageHeader\n  title="${args.title}"${args.description ? `\n  description="${args.description}"` : ""}${args.actionLabel ? `\n  primaryAction={{ label: "${args.actionLabel}", onClick: openForm }}` : ""}\n/>`,
};

// ───────────────────────── Foundations ─────────────────────────

const SURFACES = [
  ["background", "Page"],
  ["card", "Card"],
  ["muted", "Muted"],
  ["popover", "Popover"],
] as const;
const MEANINGS = ["primary", "success", "warning", "destructive", "info"] as const;

const colors: Story = {
  id: "colors",
  name: "Colours",
  group: "Foundations",
  description:
    "Every colour a component may use, in the theme you are looking at. Switch light and dark from the top bar.",
  controls: {},
  wide: true,
  Preview: () => (
    <Stack5>
      <Grid>
        {SURFACES.map(([token, name]) => (
          <StyledStack6
            key={token}
            $background={`var(--${token})`}
          >
            <Text3>{name}</Text3>
            <Text4>Secondary text</Text4>
            <Text5>--{token}</Text5>
          </StyledStack6>
        ))}
      </Grid>
      <Grid2>
        {MEANINGS.map((token) => (
          <Stack3 key={token}>
            <StyledRow4
              $background={`var(--${token})`}
              $color={`var(--${token}-foreground)`}
            >
              {token}
            </StyledRow4>
            <StyledRow5
              $background={`var(--${token}-subtle, var(--muted))`}
              $color={`var(--${token}-subtle-foreground, var(--foreground))`}
            >
              subtle
            </StyledRow5>
          </Stack3>
        ))}
      </Grid2>
      <Row6>
        <StyledBox4>
          <Row7>Border</Row7>
        </StyledBox4>
        <StyledBox42>
          <Row7>Field edge</Row7>
        </StyledBox42>
        <Button>Primary</Button>
        <Button variant="secondary">Secondary</Button>
        <Button variant="outline">Outline</Button>
      </Row6>
    </Stack5>
  ),
  code: () =>
    `import { color } from "@ui/tokens/tokens";\n\nbackground-color: \${color.card};\ncolor: \${color.mutedForeground};`,
};

const typography: Story = {
  id: "typography",
  name: "Type scale",
  group: "Foundations",
  description: "One family, seven sizes, three weights. Figures use tabular digits so columns of rupees line up.",
  controls: {},
  wide: true,
  Preview: () => (
    <Stack7>
      {[
        ["32", "font-size: 2rem;", "Fleet overview"],
        ["24", "font-size: 1.5rem; line-height: calc(2 / 1.5);", "Loans and EMIs"],
        ["20", "font-size: 1.25rem; line-height: calc(1.75 / 1.25);", "Record a payment"],
        ["16", "font-size: 1rem; line-height: calc(1.5 / 1);", "Body text for forms and paragraphs"],
        ["14", "font-size: 0.875rem; line-height: calc(1.25 / 0.875);", "Default size for controls and table cells"],
        ["13", "font-size: 0.8125rem;", "Dense table cells and secondary lines"],
        ["12", "font-size: 0.75rem; line-height: calc(1 / 0.75);", "Captions and badge labels"],
      ].map(([size, scale, sample]) => (
        <Row8 key={size}>
          <Text6>{size}</Text6>
          <TypeSample $scale={scale}>{sample}</TypeSample>
        </Row8>
      ))}
      <Row9>
        <Text7>Regular 400</Text7>
        <Text8>Medium 500</Text8>
        <Text9>Semibold 600</Text9>
        <Text10>₹1,84,500.00 · ₹12,500.50</Text10>
      </Row9>
    </Stack7>
  ),
  code: () =>
    `import { fontSize, fontWeight } from "@ui/tokens/tokens";\n\nfont-size: \${fontSize.sm};\nfont-weight: \${fontWeight.medium};`,
};

const radio: Story = {
  id: "radio",
  name: "Radio",
  group: "Inputs",
  description:
    "Pick exactly one of a few visible options. Arrow keys move between them. A group can show its heading, a hint or an error.",
  controls: {
    orientation: { type: "select", options: ["vertical", "horizontal"], default: "vertical" },
    size: { type: "select", options: ["md", "sm", "lg"], default: "md" },
    showLabel: { type: "boolean", default: false },
    hint: { type: "text", default: "" },
    error: { type: "text", default: "" },
    disabled: { type: "boolean", default: false },
  },
  Preview: function Preview({ args }) {
    const [value, setValue] = useState("monthly");
    return (
      <RadioGroup
        label="Pay type"
        value={value}
        onValueChange={setValue}
        orientation={args.orientation as "vertical"}
        size={args.size as "md"}
        showLabel={Boolean(args.showLabel)}
        hint={args.hint ? String(args.hint) : undefined}
        error={args.error ? String(args.error) : undefined}
        disabled={Boolean(args.disabled)}
        items={[
          { value: "monthly", label: "Monthly salary", hint: "Same amount every month" },
          { value: "per-trip", label: "Per trip" },
          { value: "contract", label: "Contract", disabled: true },
        ]}
      />
    );
  },
  Examples: () => (
    <Row10>
      <Radio name="demo" defaultChecked>
        Selected
      </Radio>
      <Radio name="demo">Not selected</Radio>
      <Radio name="demo" disabled>
        Disabled
      </Radio>
    </Row10>
  ),
  code: (args) =>
    `<RadioGroup\n  label="Pay type"\n  value={payType}\n  onValueChange={setPayType}${args.orientation !== "vertical" ? `\n  orientation="${args.orientation}"` : ""}${args.size !== "md" ? `\n  size="${args.size}"` : ""}${args.showLabel ? "\n  showLabel" : ""}\n  items={[{ value: "monthly", label: "Monthly salary" }, …]}\n/>`,
};

const statusDot: Story = {
  id: "status-dot",
  name: "StatusDot",
  group: "Feedback",
  description: "A dot and a word for status in a table or beside a name. The word carries the meaning.",
  controls: {
    tone: { type: "select", options: TONES, default: "success" },
    children: { type: "text", default: "Active" },
  },
  Preview: ({ args }) => <StatusDot tone={args.tone as "success"}>{String(args.children)}</StatusDot>,
  Examples: () => (
    <Row11>
      <StatusDot tone="success">Active</StatusDot>
      <StatusDot tone="warning">Expiring soon</StatusDot>
      <StatusDot tone="danger">Overdue</StatusDot>
      <StatusDot tone="info">Scheduled</StatusDot>
      <StatusDot tone="neutral">Closed</StatusDot>
    </Row11>
  ),
  code: (args) =>
    jsx(
      "StatusDot",
      args,
      {
        tone: { type: "select", options: TONES, default: "neutral" },
        children: { type: "text", default: "" },
      },
      { children: "children" },
    ),
};

const highlight: Story = {
  id: "highlight",
  name: "Highlight",
  group: "Feedback",
  description: "Marks the part of a text a search matched. Capitals and spaces are ignored, so \"ka01\" finds \"KA 01 AB 1234\".",
  controls: {
    text: { type: "text", default: "KA 01 AB 1234" },
    query: { type: "text", default: "ka01" },
  },
  Preview: ({ args }) => <Highlight text={String(args.text)} query={String(args.query)} />,
  Examples: () => (
    <Row11>
      <Highlight text="KA 01 AB 1234" query="ka01" />
      <Highlight text="Sri Srinivasa Logistics" query="srini" />
      <Highlight text="No match here" query="zz" />
    </Row11>
  ),
  code: (args) => `<Highlight text="${String(args.text)}" query="${String(args.query)}" />`,
};

const truncatedText: Story = {
  id: "truncated-text",
  name: "TruncatedText",
  group: "Feedback",
  description: "One line that ends in \"…\" when it does not fit, with the whole text in a tooltip on hover. It wraps on phones.",
  controls: {
    text: { type: "text", default: "Heavy Commercial Vehicle (HCV) with a 32 foot closed container" },
  },
  Preview: ({ args }) => <TruncatedText text={String(args.text)} />,
  code: (args) => `<TruncatedText text="${String(args.text)}" />`,
};

const panel: Story = {
  id: "panel",
  name: "Panel",
  group: "Data display",
  description: "A bordered surface for a section of a page. It drops its box on phones.",
  controls: { padded: { type: "boolean", default: true } },
  wide: true,
  Preview: ({ args }) => (
    <StyledPanel padded={Boolean(args.padded)}>
      <Paragraph3>Filters</Paragraph3>
      <Paragraph2>Status, vehicle and date range sit here, above the list.</Paragraph2>
    </StyledPanel>
  ),
  code: (args) => `<Panel${args.padded ? " padded" : ""}>\n  …\n</Panel>`,
};

const statStrip: Story = {
  id: "stat-strip",
  name: "StatStrip",
  group: "Data display",
  description: "A row of StatCards: an even grid on desktop, one scrolling line of tiles on phones.",
  controls: {},
  wide: true,
  Preview: () => (
    <StyledStatStrip>
      <StatCard title="Active loans" value="31" icon={<WalletIcon size={20} />} />
      <StatCard
        title="Overdue EMIs"
        value="₹1,84,500"
        subtext="7 loans"
        tone="critical"
        icon={<WalletIcon size={20} />}
      />
      <StatCard title="Paid this month" value="₹9,62,000" tone="positive" icon={<WalletIcon size={20} />} />
    </StyledStatStrip>
  ),
  code: () => `<StatStrip>\n  <StatCard title="Active loans" value="31" icon={…} />\n  …\n</StatStrip>`,
};

const pageContainer: Story = {
  id: "page-container",
  name: "PageContainer",
  group: "Data display",
  description: "The page's column: centred, capped so a wide monitor does not stretch a form, with the side padding.",
  controls: {
    width: {
      type: "select",
      options: ["narrow", "default", "full"],
      default: "default",
    },
  },
  wide: true,
  Preview: ({ args }) => (
    <Box5>
      <PageContainer width={args.width as "default"}>
        <Box6>Page content sits in this column.</Box6>
      </PageContainer>
    </Box5>
  ),
  code: (args) => `<PageContainer${args.width !== "default" ? ` width="${args.width}"` : ""}>\n  …\n</PageContainer>`,
};

const multiSelect: Story = {
  id: "multi-select",
  name: "MultiSelect",
  group: "Inputs",
  description: "Pick several from a list: search, tick, select all. The field names them, or counts them past `maxLabels`.",
  controls: {
    fieldSize: { type: "select", options: ["default", "sm", "lg"], default: "default" },
    maxLabels: { type: "number", default: 2, min: 0, max: 6, step: 1 },
    searchable: { type: "boolean", default: true },
    selectAll: { type: "boolean", default: true },
    clearable: { type: "boolean", default: true },
    descriptions: { type: "boolean", default: false },
    loading: { type: "boolean", default: false },
    invalid: { type: "boolean", default: false },
    disabled: { type: "boolean", default: false },
  },
  Preview: function Preview({ args }) {
    const [value, setValue] = useState<string[]>([]);
    return (
      <Box2>
        <MultiSelect<FleetVehicle>
          aria-label="Vehicles"
          placeholder="Pick vehicles"
          options={FLEET_PICKER}
          value={value}
          onValueChange={setValue}
          getOptionLabel={(v) => v.label}
          getOptionValue={(v) => v.value}
          getOptionDisabled={(v) => v.retired}
          getOptionDescription={args.descriptions ? (v) => `${v.kind} · ${v.model}` : undefined}
          fieldSize={args.fieldSize as "default"}
          maxLabels={Number(args.maxLabels)}
          searchable={Boolean(args.searchable)}
          selectAll={Boolean(args.selectAll)}
          clearable={Boolean(args.clearable)}
          loading={Boolean(args.loading)}
          invalid={Boolean(args.invalid)}
          disabled={Boolean(args.disabled)}
        />
      </Box2>
    );
  },
  code: (args) =>
    `<MultiSelect\n  aria-label="Vehicles"\n  options={vehicles}\n  value={vehicleIds}\n  onValueChange={setVehicleIds}\n  getOptionLabel={(v) => v.label}\n  getOptionValue={(v) => v.id}${Number(args.maxLabels) !== 2 ? `\n  maxLabels={${args.maxLabels}}` : ""}${args.searchable ? "" : "\n  searchable={false}"}${args.selectAll ? "" : "\n  selectAll={false}"}\n/>`,
};

const passwordInputControls = {
  disabled: { type: "boolean", default: false },
} as const;

const passwordInput: Story = {
  id: "password-input",
  name: "PasswordInput",
  group: "Inputs",
  description: "A password field with a button that shows what was typed. Takes the same options as `Input`.",
  controls: passwordInputControls,
  Preview: ({ args }) => <PasswordInput aria-label="Password" defaultValue="open-sesame" disabled={Boolean(args.disabled)} />,
  code: (args) => jsx("PasswordInput", args, passwordInputControls),
};

const filterButtonControls = {
  count: { type: "number", default: 2, min: 0, max: 20, step: 1 },
  showLabel: { type: "select", options: ["always", "desktop", "never"], default: "always" },
} as const;

const filterButton: Story = {
  id: "filter-button",
  name: "FilterButton",
  group: "Actions",
  description:
    "The button that opens a list's filters, with the number that are on. `showLabel=\"desktop\"` keeps only the icon on a narrow screen, `never` everywhere.",
  controls: filterButtonControls,
  Preview: ({ args }) => <FilterButton count={Number(args.count)} showLabel={args.showLabel as "always"} />,
  code: (args) => jsx("FilterButton", args, filterButtonControls),
};

const periodStepperControls = {
  disabled: { type: "boolean", default: false },
} as const;

const periodStepper: Story = {
  id: "period-stepper",
  name: "PeriodStepper",
  group: "Navigation",
  description: "Back one, the current period, on one. The middle takes any content, e.g. a month's name or a picker.",
  controls: periodStepperControls,
  Preview: function Preview({ args }) {
    const [day, setDay] = useState(1);
    return (
      <PeriodStepper
        previousLabel="Previous day"
        nextLabel="Next day"
        onPrevious={() => setDay((d) => Math.max(1, d - 1))}
        onNext={() => setDay((d) => Math.min(31, d + 1))}
        previousDisabled={day === 1}
        nextDisabled={day === 31}
        disabled={Boolean(args.disabled)}
      >
        {day} October
      </PeriodStepper>
    );
  },
  code: (args) =>
    jsx("PeriodStepper", args, periodStepperControls, { extra: ["onPrevious={back}", "onNext={forward}"] }),
};

export const STORIES: Story[] = [
  colors,
  typography,
  ...FOUNDATION_STORIES,
  button,
  menu,
  tooltip,
  input,
  textarea,
  numberInput,
  moneyInput,
  checkbox,
  multiSelect,
  switchStory,
  radio,
  selectStory,
  formField,
  label,
  combobox,
  datePicker,
  monthPicker,
  segmentedControl,
  alert,
  badge,
  chip,
  avatar,
  spinner,
  refreshRail,
  numberPlate,
  statusDot,
  highlight,
  truncatedText,
  loadingOverlay,
  skeleton,
  toast,
  accordion,
  tabs,
  pagination,
  pageHeader,
  modal,
  bottomSheet,
  confirmModal,
  dataTable,
  enterpriseTable,
  panel,
  statStrip,
  pageContainer,
  money,
  statCard,
  card,
  emptyState,
  passwordInput,
  filterButton,
  periodStepper,
  ...DESKTOP_STORIES,
  ...PHONE_STORIES,
];

export type { Args };
