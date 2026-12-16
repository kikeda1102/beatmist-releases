import styled, { css } from "styled-components";
import { colors } from "../../styles/theme";

interface ButtonStyleProps {
  $variant?: "primary" | "secondary";
  $size?: "sm" | "md" | "lg";
}

const sizeStyles = {
  sm: css`
    padding: 0.5rem 1rem;
    font-size: 0.875rem;
  `,
  md: css`
    padding: 0.75rem 1.5rem;
    font-size: 1rem;
  `,
  lg: css`
    padding: 1rem 2rem;
    font-size: 1.125rem;
  `,
};

const buttonStyles = css<ButtonStyleProps>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  border-radius: 0.5rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  white-space: nowrap;
  font-family: inherit;
  text-decoration: none;

  ${({ $size = "md" }) => sizeStyles[$size]}

  ${({ $variant = "primary" }) =>
    $variant === "primary"
      ? css`
          background-color: ${colors.accent};
          color: ${colors.textOnAccent};
          border: none;

          &:hover {
            background-color: ${colors.accentHover};
            transform: translateY(-1px);
          }
        `
      : css`
          background: transparent;
          color: ${colors.textPrimary};
          border: 1px solid ${colors.border};

          &:hover {
            border-color: ${colors.borderHover};
            background-color: rgba(255, 255, 255, 0.03);
          }
        `}
`;

const StyledLink = styled.a<ButtonStyleProps>`
  ${buttonStyles}
`;

const StyledButton = styled.button<ButtonStyleProps>`
  ${buttonStyles}
`;

/** 押せないボタン。理由は、ホバーとフォーカスでツールチップに出す（disabled 属性ではホバーが届かないため aria-disabled を使う） */
const StyledDisabledButton = styled(StyledButton)`
  position: relative;
  /* opacity だと、ツールチップまで透けるため、色を直接変える */
  background: ${colors.border};
  color: ${colors.textSecondary};
  border: none;
  cursor: not-allowed;

  &:hover {
    transform: none;
    background: ${colors.border};
  }

  &::after {
    content: attr(data-reason);
    position: absolute;
    bottom: calc(100% + 0.5rem);
    left: 50%;
    transform: translateX(-50%);
    width: max-content;
    max-width: 16rem;
    padding: 0.5rem 0.75rem;
    border-radius: 0.375rem;
    background: ${colors.bgPrimary};
    border: 1px solid ${colors.borderHover};
    color: ${colors.textPrimary};
    z-index: 1;
    font-size: 0.8125rem;
    font-weight: 400;
    white-space: normal;
    line-height: 1.5;
    opacity: 0;
    pointer-events: none;
    transition: opacity 0.15s ease;
  }

  &:hover::after,
  &:focus-visible::after {
    opacity: 1;
  }
`;

interface Props {
  href?: string;
  onClick?: () => void;
  /** 指定すると、押せないボタンとして表示し、この文言を理由としてツールチップに出す */
  disabledReason?: string;
  variant?: "primary" | "secondary";
  size?: "sm" | "md" | "lg";
  children: React.ReactNode;
}

export default function Button({
  href,
  onClick,
  disabledReason,
  variant = "primary",
  size = "md",
  children,
}: Props) {
  if (disabledReason) {
    return (
      <StyledDisabledButton
        type="button"
        aria-disabled="true"
        data-reason={disabledReason}
        $variant={variant}
        $size={size}
      >
        {children}
      </StyledDisabledButton>
    );
  }

  if (onClick) {
    return (
      <StyledButton type="button" onClick={onClick} $variant={variant} $size={size}>
        {children}
      </StyledButton>
    );
  }

  const isExternal = href?.startsWith("http");

  return (
    <StyledLink
      href={href}
      $variant={variant}
      $size={size}
      {...(isExternal && { target: "_blank", rel: "noopener noreferrer" })}
    >
      {children}
    </StyledLink>
  );
}
