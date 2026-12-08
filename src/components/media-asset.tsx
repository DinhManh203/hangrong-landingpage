import Image from "next/image";

interface SmartImageProps {
  src: string;
  alt: string;
  width: number;
  height: number;
  className?: string;
  loading?: "eager" | "lazy";
}

export function SmartImage({
  src,
  alt,
  width,
  height,
  className,
  loading,
}: SmartImageProps) {
  const safeSrc = src?.trim() || "/logo-images/header_logo.png";
  const isRemoteOrUpload =
    safeSrc.startsWith("http://") ||
    safeSrc.startsWith("https://") ||
    safeSrc.startsWith("data:") ||
    safeSrc.startsWith("/uploads/");
  const isAnimated = safeSrc.endsWith(".webp") || safeSrc.endsWith(".gif");

  if (isRemoteOrUpload) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={safeSrc}
        alt={alt}
        width={width}
        height={height}
        loading={loading}
        className={className}
      />
    );
  }

  return (
    <Image
      src={safeSrc}
      alt={alt}
      width={width}
      height={height}
      loading={loading}
      unoptimized={isAnimated}
      className={className}
    />
  );
}
