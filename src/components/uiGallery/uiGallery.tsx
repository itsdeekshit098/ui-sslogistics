"use client";

import { useMemo, useState } from "react";
import { Button } from "@ui/components/button";
import { Input } from "@ui/components/input";
import { NumberInput } from "@ui/components/numberInput";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@ui/components/select";
import { Switch } from "@ui/components/switch";
import { ToastProvider } from "@ui/components/toast";
import { RefreshCwIcon } from "@ui/icons";
import { STORIES } from "./uiGallery.stories";
import { PhonePreview } from "./uiGallery.phone";
import type { Args, Control, Story, StoryGroup } from "./uiGallery.types";
import { defaultsOf } from "./uiGallery.utils";
import { Box } from "@ui/components/box";
import { Box2, Box3, Box4, Grid, Heading2, Heading3, Heading4, Heading5, Paragraph2, Paragraph3, Paragraph4, Pressable, Row, Stack, Stack2, Stack3, Stack4, Stack5, Stack6, Stack7, StyledInput, StyledSearchIcon, UiGalleryCode, UiGalleryMain, UiGalleryStage } from "./uiGallery.styled";

const GROUP_ORDER: StoryGroup[] = [
  "Foundations",
  "Actions",
  "Inputs",
  "Pickers",
  "Feedback",
  "Navigation",
  "Overlays",
  "Data display",
  "Phone",
];

function ControlField({
  name,
  control,
  value,
  onChange,
}: {
  name: string;
  control: Control;
  value: Args[string];
  onChange: (value: Args[string]) => void;
}) {
  const id = `ui-gallery-control-${name}`;
  switch (control.type) {
    case "boolean":
      return <Switch id={id} size="sm" checked={Boolean(value)} onCheckedChange={onChange} aria-label={name} />;
    case "text":
      return <Input id={id} value={String(value)} onChange={(e) => onChange(e.target.value)} />;
    case "number":
      return (
        <NumberInput
          id={id}
          value={Number(value)}
          min={control.min}
          max={control.max}
          step={control.step}
          maxDecimals={2}
          allowNegative={(control.min ?? 0) < 0}
          // An emptied field is "no number yet" while someone retypes it; keep the last value.
          onValueChange={(next) => next !== null && onChange(next)}
        />
      );
    case "select":
      return (
        <Select value={String(value)} onValueChange={onChange}>
          <SelectTrigger id={id}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {control.options.map((option) => (
              <SelectItem key={option} value={option}>
                {option}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      );
  }
}

function Stage({ story, args }: { story: Story; args: Args }) {
  const { Preview, Examples } = story;
  // A Phone part has no desktop look, so its frame is the whole stage.
  const phoneOnly = story.group === "Phone";
  return (
    <Stack>
      <Box as="section" aria-label="Preview">
        {phoneOnly ? (
          <PhonePreview story={story} args={args} part="preview" />
        ) : (
          <UiGalleryStage
            data-testid="ui-gallery-stage"
            $storyWide={Boolean(story.wide)}
          >
            <Preview args={args} />
          </UiGalleryStage>
        )}
      </Box>

      {story.phone && !phoneOnly && (
        <Stack2 forwardedAs="section" aria-label="On a phone">
          <Heading2 level={2}>On a phone</Heading2>
          <PhonePreview story={story} args={args} part="preview" />
        </Stack2>
      )}

      {Examples && (
        <Stack2 forwardedAs="section" aria-label="All variants">
          <Heading2 level={2}>All variants</Heading2>
          {phoneOnly ? (
            <PhonePreview story={story} args={args} part="examples" />
          ) : (
            <Box2>
              <Examples />
            </Box2>
          )}
        </Stack2>
      )}

      <Stack2 forwardedAs="section" aria-label="Code">
        <Heading2 level={2}>Code</Heading2>
        <UiGalleryCode
          data-testid="ui-gallery-code"
        >
          {story.code(args)}
        </UiGalleryCode>
      </Stack2>
    </Stack>
  );
}

/**
 * A page for looking at the UI library: a list of components on the left, the
 * live component with dummy data in the middle, and its options on the right.
 * Changing an option changes the component, and the code under it.
 */
export function UiGallery({ initialId }: { initialId?: string }) {
  const [activeId, setActiveId] = useState(
    STORIES.some((s) => s.id === initialId) ? (initialId as string) : STORIES[0].id,
  );
  const [query, setQuery] = useState("");
  const [argsById, setArgsById] = useState<Record<string, Args>>({});

  const story = STORIES.find((s) => s.id === activeId) ?? STORIES[0];
  const args = argsById[story.id] ?? defaultsOf(story.controls);
  const controlEntries = Object.entries(story.controls);

  const groups = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const matches = STORIES.filter((s) => !needle || s.name.toLowerCase().includes(needle));
    return GROUP_ORDER.map((group) => ({
      group,
      items: matches.filter((s) => s.group === group),
    })).filter((g) => g.items.length > 0);
  }, [query]);

  const select = (id: string) => {
    setActiveId(id);
    window.history.replaceState(null, "", `?component=${id}`);
  };

  return (
    <ToastProvider>
      <Grid>
        {/* Components */}
        <Stack3 forwardedAs="nav"
          aria-label="Components"
        >
          <Box3>
            <StyledSearchIcon
              size={16}
            />
            <StyledInput
              aria-label="Find components"
              placeholder="Find components"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </Box3>
          {groups.length === 0 && <Paragraph2>No component matches “{query}”.</Paragraph2>}
          {groups.map(({ group, items }) => (
            <Stack4 key={group}>
              <Heading3 level={2}>{group}</Heading3>
              {items.map((item) => (
                <Pressable
                  key={item.id}
                  type="button"
                  data-testid={`ui-gallery-item-${item.id}`}
                  aria-current={item.id === story.id ? "page" : undefined}
                  onClick={() => select(item.id)}
                  $storyId={Boolean(item.id === story.id)}
                >
                  {item.name}
                </Pressable>
              ))}
            </Stack4>
          ))}
        </Stack3>

        {/* The component */}
        <UiGalleryMain forwardedAs="section" aria-label="Component" data-testid="ui-gallery-main">
          <Stack4 forwardedAs="header">
            <Heading4 level={1}>{story.name}</Heading4>
            <Paragraph3>{story.description}</Paragraph3>
          </Stack4>
          <Stage key={story.id} story={story} args={args} />
        </UiGalleryMain>

        {/* Options */}
        <Stack5 forwardedAs="aside"
          aria-label="Options"
        >
          <Row>
            <Heading5 level={2}>Options</Heading5>
            <Button
              variant="ghost"
              size="sm"
              disabled={controlEntries.length === 0}
              onClick={() =>
                setArgsById((prev) => ({
                  ...prev,
                  [story.id]: defaultsOf(story.controls),
                }))
              }
            >
              <RefreshCwIcon size={14} />
              Reset
            </Button>
          </Row>
          {controlEntries.length === 0 ? (
            <Paragraph4>This component has no options to change.</Paragraph4>
          ) : (
            <Stack6>
              {controlEntries.map(([name, control]) => (
                <Stack7 key={name}>
                  <Box4 forwardedAs="label" htmlFor={`ui-gallery-control-${name}`}>
                    {name}
                  </Box4>
                  <ControlField
                    name={name}
                    control={control}
                    value={args[name]}
                    onChange={(value) =>
                      setArgsById((prev) => ({
                        ...prev,
                        [story.id]: {
                          ...(prev[story.id] ?? defaultsOf(story.controls)),
                          [name]: value,
                        },
                      }))
                    }
                  />
                </Stack7>
              ))}
            </Stack6>
          )}
        </Stack5>
      </Grid>
    </ToastProvider>
  );
}
