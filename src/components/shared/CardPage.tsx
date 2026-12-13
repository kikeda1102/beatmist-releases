import styled from "styled-components";
import { colors, fonts, media } from "../../styles/theme";

export const Page = styled.div`
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 2rem 1rem;
  background-color: ${colors.bgPrimary};
`;

export const Card = styled.div`
  background-color: ${colors.bgCard};
  border: 1px solid ${colors.border};
  border-radius: 1rem;
  padding: 2.5rem;
  max-width: 520px;
  width: 100%;
  text-align: center;
`;

export const Logo = styled.h1`
  font-family: ${fonts.heading};
  font-size: 1.5rem;
  font-weight: 700;
  color: ${colors.textPrimary};
  margin-bottom: 2rem;
`;

export const Title = styled.h2`
  font-family: ${fonts.heading};
  font-size: 1.5rem;
  font-weight: 700;
  color: ${colors.textPrimary};
  margin-bottom: 0.5rem;

  ${media.md} {
    font-size: 1.75rem;
  }
`;

export const Subtitle = styled.p`
  font-size: 1rem;
  color: ${colors.textSecondary};
  margin-bottom: 2rem;
`;

export const HomeLink = styled.a`
  font-size: 0.875rem;
  color: ${colors.textMuted};
  text-decoration: none;

  &:hover {
    color: ${colors.textPrimary};
  }
`;

export const StatusText = styled.p`
  font-size: 1rem;
  color: ${colors.textSecondary};
  padding: 2rem 0;
`;

export const ErrorText = styled.p`
  font-size: 1rem;
  color: ${colors.accent};
  padding: 2rem 0;
`;

export const ErrorDetail = styled.p`
  font-size: 0.875rem;
  color: ${colors.textMuted};
  margin-top: 1rem;
`;
