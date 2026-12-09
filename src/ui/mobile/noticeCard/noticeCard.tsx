"use client";

import { ChevronRightIcon, XIcon } from "../../icons";
import { Card, Chevron, Description, Icon, Text, Title } from "./noticeCard.styles";
import type { NoticeCardProps } from "./noticeCard.types";

/**
 * A navy card above a phone list for the one thing that needs doing there
 * ("3 papers need attention"). With `onClick` the whole card is a button.
 */
export function NoticeCard({ icon, tone = "danger", title, description, onClick, pressed, testId }: NoticeCardProps) {
  return (
    <Card
      as={onClick ? "button" : "div"}
      type={onClick ? "button" : undefined}
      $button={!!onClick}
      onClick={onClick}
      aria-pressed={onClick && pressed !== undefined ? pressed : undefined}
      data-ui="notice-card"
      data-testid={testId}
    >
      <Icon $tone={tone} aria-hidden="true">
        {icon}
      </Icon>
      <Text>
        <Title>{title}</Title>
        {description && <Description>{description}</Description>}
      </Text>
      {onClick && (
        <Chevron aria-hidden="true">
          {pressed ? <XIcon size={18} /> : <ChevronRightIcon size={18} />}
        </Chevron>
      )}
    </Card>
  );
}
