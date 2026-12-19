import { useEffect, useRef, useState } from "react";
import styled, { keyframes } from "styled-components";
import { breakpoints, colors, media } from "../../styles/theme";
import { useTranslation } from "../../i18n";

interface Source {
  src: string;
  width: number;
  height: number;
}

type Status = "loading" | "loaded" | "failed";

const NARROW_IMAGE_MAX_WIDTH = "400px";

const spin = keyframes`
  to {
    transform: rotate(360deg);
  }
`;

const Frame = styled.div`
  position: relative;
  max-width: ${NARROW_IMAGE_MAX_WIDTH};
  margin: 0 auto;
  overflow: hidden;
  border: 1px solid ${colors.border};
  border-radius: 0.75rem;

  img {
    display: block;
    width: 100%;
    height: auto;
  }

  ${media.md} {
    max-width: none;
  }
`;

const Overlay = styled.div`
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.75rem;
  background: ${colors.bgCard};
  color: ${colors.textSecondary};
  font-size: 0.875rem;
`;

const Spinner = styled.span`
  width: 1.5rem;
  height: 1.5rem;
  border: 2px solid ${colors.border};
  border-top-color: ${colors.accent};
  border-radius: 50%;
  animation: ${spin} 0.8s linear infinite;
`;

const Retry = styled.button`
  padding: 0.5rem 1rem;
  border: 1px solid ${colors.border};
  border-radius: 0.5rem;
  background: transparent;
  color: ${colors.textPrimary};
  cursor: pointer;
`;

export default function LoadingPicture({
  alt,
  wide,
  narrow,
}: {
  alt: string;
  wide: Source;
  narrow: Source;
}) {
  const { t } = useTranslation();
  const [status, setStatus] = useState<Status>("loading");
  const [attempt, setAttempt] = useState(0);
  const image = useRef<HTMLImageElement>(null);

  // 画面の組み立てより先に読み込みが終わると onLoad が呼ばれないため、ここでも確かめる
  useEffect(() => {
    if (image.current?.complete && image.current.naturalWidth > 0) {
      setStatus("loaded");
    }
  }, [attempt]);

  const retry = () => {
    setStatus("loading");
    setAttempt((count) => count + 1);
  };

  return (
    <Frame>
      <picture key={attempt}>
        <source
          media={`(min-width: ${breakpoints.md})`}
          srcSet={wide.src}
          width={wide.width}
          height={wide.height}
        />
        <img
          ref={image}
          src={narrow.src}
          width={narrow.width}
          height={narrow.height}
          alt={alt}
          loading="lazy"
          onLoad={() => setStatus("loaded")}
          onError={() => setStatus("failed")}
        />
      </picture>
      {status === "loading" && (
        <Overlay role="status">
          <Spinner aria-hidden="true" />
          {t("読み込み中...")}
        </Overlay>
      )}
      {status === "failed" && (
        <Overlay role="alert">
          {t("画像を読み込めませんでした。")}
          <Retry type="button" onClick={retry}>
            {t("再読み込み")}
          </Retry>
        </Overlay>
      )}
    </Frame>
  );
}
