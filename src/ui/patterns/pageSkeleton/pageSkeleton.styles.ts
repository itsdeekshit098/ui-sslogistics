import styled, { css } from "styled-components";
import { color, radius, shadow, space } from "../../tokens/tokens";
import { onDesktop, onPhone, stack } from "../../styles/mixins";

export const AdminPage = styled.div`
  @layer ui {
    flex: 1;
    ${stack(space[6])}
  }

  /* Phones draw PhonePage instead (the admin loading screen holds both). */
  ${onPhone(css`
    display: none;
  `)}
`;

/**
 * The phone page shape every list screen shares: the search field and its
 * filter button, the filter bar, then one card of rows.
 */
export const PhonePage = styled.div<{ $phoneOnly?: boolean }>`
  @layer ui {
    ${stack(space[3])}
  }

  ${({ $phoneOnly }) =>
    $phoneOnly &&
    onDesktop(css`
      display: none;
    `)}
`;

export const PhoneSearchRow = styled.div`
  @layer ui {
    display: flex;
    gap: ${space[2]};
  }
`;

export const PhoneCard = styled.div`
  @layer ui {
    border: 1px solid ${color.border};
    border-radius: ${radius.card};
    background-color: ${color.card};
    overflow: hidden;
  }
`;

export const PhoneRow = styled.div`
  @layer ui {
    display: flex;
    align-items: center;
    gap: ${space[3]};
    padding: ${space[3]};

    & + & {
      border-top: 1px solid ${color.border};
    }
  }
`;

export const PhoneLines = styled.div`
  @layer ui {
    flex: 1;
    min-width: 0;
    ${stack(space[2])}
  }
`;

export const AdminStatGrid = styled.div`
  @layer ui {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: ${space[4]};
  }

  ${onDesktop(css`
    grid-template-columns: repeat(4, minmax(0, 1fr));
  `)}
`;

export const LoginPage = styled.div`
  @layer ui {
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: 100vh;
    background-color: color-mix(in oklab, ${color.muted} 50%, transparent);
    padding: ${space[4]};
  }
`;

export const LoginCard = styled.div`
  @layer ui {
    width: 100%;
    max-width: 28rem;
    border-radius: ${radius.modal};
    border-width: 1px;
    border-style: solid;
    border-color: ${color.border};
    background-color: ${color.card};
    padding: ${space[8]};
    box-shadow: ${shadow.card};
    ${stack(space[6])}
  }
`;

export const LoginHeading = styled.div`
  @layer ui {
    text-align: center;
    ${stack(space[2])}
  }
`;

export const LoginForm = styled.div`
  @layer ui {
    ${stack(space[4])}
  }
`;

export const LoginField = styled.div`
  @layer ui {
    ${stack(space[2])}
  }
`;
