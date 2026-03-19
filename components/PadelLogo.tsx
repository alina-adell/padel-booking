interface Props {
  size?: number
  className?: string
}

export default function PadelLogo({ size = 40, className = "" }: Props) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src="/images/padellogo.jpg"
      alt="Padel Booking"
      width={size}
      height={size}
      className={className}
      style={{ objectFit: "contain" }}
    />
  )
}
