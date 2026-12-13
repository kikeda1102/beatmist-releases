import { type FormEvent, useState } from "react";
import styled from "styled-components";
import { colors, fonts, media, spacing } from "../styles/theme";
import { licenseResend } from "../data/content";
import { useTranslation } from "../i18n";
import { postLicenseResend } from "../lib/licenseResendApi";
import { contactFormSchema } from "../lib/validations/contact";

const Section = styled.section`
  padding: ${spacing.sectionPadding} 1.5rem;
  background-color: ${colors.bgPrimary};
`;

const Container = styled.div`
  max-width: 640px;
  margin: 0 auto;
`;

const SectionTitle = styled.h2`
  font-family: ${fonts.heading};
  font-size: 1.5rem;
  font-weight: 700;
  text-align: center;
  margin-bottom: 1rem;
  color: ${colors.textPrimary};

  ${media.md} {
    font-size: 2rem;
  }
`;

const IntroText = styled.p`
  text-align: center;
  color: ${colors.textSecondary};
  font-size: 1rem;
  margin-bottom: 2rem;
  line-height: 1.8;
`;

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;

const Label = styled.label`
  font-family: ${fonts.body};
  font-size: 0.875rem;
  font-weight: 600;
  color: ${colors.textPrimary};
`;

const Input = styled.input`
  background-color: ${colors.bgCard};
  border: 1px solid ${colors.border};
  border-radius: 0.5rem;
  padding: 0.75rem 1rem;
  font-family: ${fonts.body};
  font-size: 1rem;
  color: ${colors.textPrimary};
  outline: none;

  &:focus {
    border-color: ${colors.accent};
    box-shadow: 0 0 0 2px ${colors.accentSubtle};
  }
`;

const ErrorText = styled.p`
  font-size: 0.8rem;
  color: ${colors.accent};
`;

const MessageBox = styled.div<{ $success: boolean }>`
  padding: 1rem;
  border-radius: 0.5rem;
  font-size: 0.9rem;
  line-height: 1.6;
  border: 1px solid
    ${({ $success }) => ($success ? colors.success : colors.accent)};
  color: ${({ $success }) => ($success ? colors.success : colors.accent)};
`;

const SubmitButton = styled.button`
  padding: 0.75rem 1.5rem;
  border-radius: 0.5rem;
  font-family: ${fonts.body};
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  background-color: ${colors.accent};
  color: ${colors.textOnAccent};
  border: none;

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

type Status = "idle" | "submitting" | "success" | "error";

export default function LicenseResend() {
  const { t } = useTranslation();
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState<string | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setMessage(null);
    setValidationError(null);

    const parsed = contactFormSchema.shape.email.safeParse(email);
    if (!parsed.success) {
      setValidationError(t(licenseResend.invalidEmail));
      return;
    }

    setStatus("submitting");
    try {
      const outcome = await postLicenseResend(parsed.data);
      if (outcome === "sent") {
        setStatus("success");
        setMessage(t(licenseResend.success).replace("{email}", parsed.data));
        setEmail("");
        return;
      }
      setStatus("error");
      setMessage(
        t(outcome === "tooManyRequests" ? licenseResend.tooManyRequests : licenseResend.error),
      );
    } catch {
      setStatus("error");
      setMessage(t(licenseResend.error));
    }
  };

  return (
    <Section id="license-resend">
      <Container>
        <SectionTitle>{t(licenseResend.title)}</SectionTitle>
        <IntroText>{t(licenseResend.description)}</IntroText>
        <Form onSubmit={handleSubmit}>
          <Label htmlFor="license-resend-email">{t(licenseResend.emailLabel)}</Label>
          <Input
            id="license-resend-email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          {validationError && <ErrorText>{validationError}</ErrorText>}
          {message && (
            <MessageBox $success={status === "success"}>
              {message.split("\n").map((line, i) => (
                <span key={i}>
                  {i > 0 && <br />}
                  {line}
                </span>
              ))}
            </MessageBox>
          )}
          <SubmitButton type="submit" disabled={status === "submitting"}>
            {status === "submitting" ? t(licenseResend.submitting) : t(licenseResend.submit)}
          </SubmitButton>
        </Form>
      </Container>
    </Section>
  );
}
