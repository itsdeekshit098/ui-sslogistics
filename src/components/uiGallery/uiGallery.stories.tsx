"use client";

import { useState, type Ref } from "react";
import { Alert } from "@ui/components/alert";
import { Avatar } from "@ui/components/avatar";
import { Badge, type BadgeVariant } from "@ui/components/badge";
import { Button, type ButtonSize, type ButtonVariant } from "@ui/components/button";
import { CardContent, CardDescription, CardHeader, CardTitle } from "@ui/components/card";
import { Checkbox } from "@ui/components/checkbox";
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
import { Switch } from "@ui/components/switch";
import { Text } from "@ui/components/text";
import { Tabs } from "@ui/components/tabs";
import { useToast } from "@ui/components/toast";
import { Tooltip } from "@ui/components/tooltip";
import { ConfirmModal } from "@ui/patterns/confirmModal";
import { EmptyState } from "@ui/patterns/emptyState";
import { StatCard } from "@ui/patterns/statCard";
import { PlusIcon, TrashIcon, PencilIcon, TruckIcon, WalletIcon } from "@ui/icons";
import { todayInIndia } from "@/lib/dateOnly";
import type { Args, Story } from "./uiGallery.types";
import { jsx, TONES } from "./uiGallery.utils";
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
  disabled: { type: "boolean", default: false },
} as const;

const button: Story = {
  id: "button",
  name: "Button",
  group: "Actions",
  description: "The one action control. `variant` is how it looks; `asChild` gives the look to a link.",
  controls: buttonControls,
  Preview: ({ args }) => (
    <Button variant={args.variant as ButtonVariant} size={args.size as ButtonSize} disabled={Boolean(args.disabled)}>
      {args.size === "icon" ? <PlusIcon size={16} /> : String(args.children)}
    </Button>
  ),
  Examples: () => (
    <Stack>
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
    </Stack>
  ),
  code: (args) => jsx("Button", args, buttonControls, { children: "children" }),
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

const tooltip: Story = {
  id: "tooltip",
  name: "Tooltip",
  group: "Actions",
  description: "A short hint on hover or focus.",
  controls: {
    content: { type: "text", default: "Mark this EMI as paid" },
    position: {
      type: "select",
      options: ["top", "bottom", "left", "right"],
      default: "top",
    },
    delay: { type: "number", default: 200, min: 0, max: 2000, step: 100 },
  },
  Preview: ({ args }) => (
    <Tooltip content={String(args.content)} position={args.position as "top"} delay={Number(args.delay)}>
      <Button variant="outline">Hover me</Button>
    </Tooltip>
  ),
  code: (args) =>
    jsx("Tooltip", args, tooltip.controls, {
      always: ["content"],
      body: "<Button>Hover me</Button>",
    }),
};

// ───────────────────────── Inputs ─────────────────────────

const inputControls = {
  placeholder: { type: "text", default: "Search vehicles" },
  disabled: { type: "boolean", default: false },
  invalid: { type: "boolean", default: false },
} as const;

const input: Story = {
  id: "input",
  name: "Input",
  group: "Inputs",
  description: "A single-line text field.",
  controls: inputControls,
  Preview: ({ args }) => (
    <StyledInput
      placeholder={String(args.placeholder)}
      disabled={Boolean(args.disabled)}
      aria-invalid={args.invalid ? true : undefined}
    />
  ),
  code: (args) =>
    jsx("Input", args, inputControls, {
      skip: ["invalid"],
      extra: args.invalid ? ["aria-invalid"] : [],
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
  size: { type: "select", options: ["md", "sm"], default: "md" },
  indeterminate: { type: "boolean", default: false },
  disabled: { type: "boolean", default: false },
} as const;

const checkbox: Story = {
  id: "checkbox",
  name: "Checkbox",
  group: "Inputs",
  description: "A yes/no choice with a label.",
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
      >
        {String(args.children)}
      </Checkbox>
    );
  },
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
  description: "Pick one from a short list.",
  controls: { disabled: { type: "boolean", default: false } },
  Preview: function Preview({ args }) {
    const [value, setValue] = useState(VEHICLES[0].value);
    return (
      <Select value={value} onValueChange={setValue} disabled={Boolean(args.disabled)}>
        <StyledSelectTrigger>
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
  code: () =>
    `<Select value={value} onValueChange={setValue}>\n  <SelectTrigger>\n    <SelectValue />\n  </SelectTrigger>\n  <SelectContent>\n    <SelectItem value="TN-38-BX-4021">TN 38 BX 4021</SelectItem>\n  </SelectContent>\n</Select>`,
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
  name: "SegmentedControl",
  group: "Pickers",
  description: "Pick one of a few views. Chips on phones.",
  controls: { disabled: { type: "boolean", default: false } },
  Preview: function Preview({ args }) {
    const [value, setValue] = useState("all");
    return (
      <SegmentedControl
        value={value}
        onValueChange={setValue}
        disabled={Boolean(args.disabled)}
        items={[
          { key: "all", label: "All", count: 42 },
          { key: "active", label: "Active", count: 31 },
          { key: "closed", label: "Closed", count: 11 },
        ]}
      />
    );
  },
  code: () =>
    `<SegmentedControl\n  value={value}\n  onValueChange={setValue}\n  items={[{ key: "all", label: "All", count: 42 }, …]}\n/>`,
};

// ───────────────────────── Feedback ─────────────────────────

const alertControls = {
  tone: { type: "select", options: TONES, default: "info" },
  title: { type: "text", default: "Insurance expires in 9 days" },
  children: {
    type: "text",
    default: "TN 38 BX 4021 needs a renewal before it can run.",
  },
} as const;

const alert: Story = {
  id: "alert",
  name: "Alert",
  group: "Feedback",
  description: "An inline message about something on the page.",
  controls: alertControls,
  Preview: ({ args }) => (
    <Alert tone={args.tone as "info"} title={args.title ? String(args.title) : undefined}>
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
  code: (args) => jsx("Alert", args, alertControls, { children: "children" }),
};

const badgeControls = {
  children: { type: "text", default: "Active" },
  variant: { type: "select", options: BADGE_VARIANTS, default: "default" },
  dot: { type: "boolean", default: false },
} as const;

const badge: Story = {
  id: "badge",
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
  size: { type: "select", options: ["md", "sm"], default: "md" },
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
      selected={Boolean(args.selected)}
      onRemove={args.removable ? () => {} : undefined}
    >
      {String(args.children)}
    </Chip>
  ),
  code: (args) =>
    jsx("Chip", args, chipControls, {
      children: "children",
      skip: ["removable"],
      extra: args.removable ? ["onRemove={clear}"] : [],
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

const toast: Story = {
  id: "toast",
  name: "Toast",
  group: "Feedback",
  description: "A message that appears and leaves by itself. Call `useToast()` anywhere under the provider.",
  controls: {
    tone: { type: "select", options: TONES, default: "success" },
    title: { type: "text", default: "Payment recorded" },
    description: { type: "text", default: "₹12,500 on loan LN-0042" },
    duration: {
      type: "number",
      default: 4000,
      min: 1000,
      max: 10000,
      step: 1000,
    },
  },
  Preview: function Preview({ args }) {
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
          })
        }
      >
        Show toast
      </Button>
    );
  },
  code: (args) =>
    `const { toast } = useToast();\n\ntoast({\n  tone: "${args.tone}",\n  title: "${args.title}",\n  description: "${args.description}",\n});`,
};

// ───────────────────────── Navigation ─────────────────────────

const tabs: Story = {
  id: "tabs",
  name: "Tabs",
  group: "Navigation",
  description: "Switch between panels. You render the active panel yourself.",
  controls: {},
  Preview: function Preview() {
    const [value, setValue] = useState("details");
    return (
      <Tabs
        value={value}
        onValueChange={setValue}
        items={[
          { key: "details", label: "Details" },
          { key: "schedule", label: "Schedule", badge: "12" },
          { key: "payments", label: "Payments" },
          { key: "documents", label: "Documents", disabled: true },
        ]}
      />
    );
  },
  code: () => `<Tabs\n  value={tab}\n  onValueChange={setTab}\n  items={[{ key: "details", label: "Details" }, …]}\n/>`,
};

const pagination: Story = {
  id: "pagination",
  name: "Pagination",
  group: "Navigation",
  description: "Page and page size for a list. The page count comes from the server's total.",
  controls: {
    totalCount: { type: "number", default: 248, min: 0, max: 5000, step: 10 },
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
        />
      </Box3>
    );
  },
  code: (args) =>
    `<Pagination\n  page={page}\n  pageSize={pageSize}\n  totalCount={${args.totalCount}}\n  onPageChange={setPage}\n  onPageSizeChange={setPageSize}\n/>`,
};

// ───────────────────────── Overlays ─────────────────────────

const confirmControls = {
  title: { type: "text", default: "Delete this vehicle?" },
  description: {
    type: "text",
    default: "This can't be undone. Its documents are removed too.",
  },
  confirmText: { type: "text", default: "Delete" },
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
          isLoading={Boolean(args.isLoading)}
        />
      </>
    );
  },
  code: (args) =>
    jsx("ConfirmModal", args, confirmControls, {
      always: ["title", "description"],
      extra: ["isOpen={open}", "onClose={close}", "onConfirm={remove}"],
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

const combobox: Story = {
  id: "combobox",
  name: "Combobox",
  group: "Inputs",
  description: "A searchable pick-one, for lists too long for a Select.",
  controls: {
    placeholder: { type: "text", default: "Search vehicles" },
    clearable: { type: "boolean", default: true },
    invalid: { type: "boolean", default: false },
    disabled: { type: "boolean", default: false },
  },
  Preview: function Preview({ args }) {
    const [value, setValue] = useState("");
    return (
      <Box2>
        <Combobox
          options={VEHICLES}
          value={value}
          onValueChange={setValue}
          getOptionLabel={(v) => v.label}
          getOptionValue={(v) => v.value}
          placeholder={String(args.placeholder)}
          clearable={Boolean(args.clearable)}
          invalid={Boolean(args.invalid)}
          disabled={Boolean(args.disabled)}
        />
      </Box2>
    );
  },
  code: (args) =>
    `<Combobox\n  options={vehicles}\n  value={vehicleId}\n  onValueChange={setVehicleId}\n  getOptionLabel={(v) => v.label}\n  getOptionValue={(v) => v.id}${args.placeholder !== "Search vehicles" ? `\n  placeholder="${args.placeholder}"` : ""}${args.clearable ? "" : "\n  clearable={false}"}${args.invalid ? "\n  invalid" : ""}${args.disabled ? "\n  disabled" : ""}\n/>`,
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
    `<Modal open={open} onOpenChange={setOpen}${args.disableBackdropClose ? "\n  disableBackdropClose" : ""}${args.disableEscapeClose ? "\n  disableEscapeClose" : ""}>\n  <ModalContent>\n    <ModalHeader>\n      <ModalTitle>${args.title}</ModalTitle>\n      <ModalDescription>${args.description}</ModalDescription>\n    </ModalHeader>\n    <ModalBody>…</ModalBody>\n    <ModalFooter>…</ModalFooter>\n  </ModalContent>\n</Modal>`,
};

const bottomSheet: Story = {
  id: "bottom-sheet",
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
  description: "Pick exactly one of a few visible options. Arrow keys move between them.",
  controls: {
    orientation: {
      type: "select",
      options: ["vertical", "horizontal"],
      default: "vertical",
    },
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
        disabled={Boolean(args.disabled)}
        items={[
          { value: "monthly", label: "Monthly salary" },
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
    `<RadioGroup\n  label="Pay type"\n  value={payType}\n  onValueChange={setPayType}${args.orientation !== "vertical" ? `\n  orientation="${args.orientation}"` : ""}\n  items={[{ value: "monthly", label: "Monthly salary" }, …]}\n/>`,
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

export const STORIES: Story[] = [
  colors,
  typography,
  button,
  menu,
  tooltip,
  input,
  textarea,
  numberInput,
  moneyInput,
  checkbox,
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
  statusDot,
  highlight,
  truncatedText,
  loadingOverlay,
  skeleton,
  toast,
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
];

export type { Args };
