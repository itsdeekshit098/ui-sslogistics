import { Card, Description, Head, Title, Titles } from "./formCard.styles";
import type { FormCardProps } from "./formCard.types";

/**
 * One section of a form. On a phone sheet it is a white card with its
 * heading; on desktop it draws nothing of its own, so the form looks as before.
 */
export function FormCard({ title, description, action, phoneOrder, children, ...props }: FormCardProps) {
  return (
    <Card data-ui="phone-card" $order={phoneOrder} {...props}>
      {(title || action) && (
        <Head>
          <Titles>
            {title && <Title>{title}</Title>}
            {description && <Description>{description}</Description>}
          </Titles>
          {action}
        </Head>
      )}
      {children}
    </Card>
  );
}
