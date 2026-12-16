import Image from "next/image";
import Link from "next/link";


export function Brand() {
  return (
    <Link className="brand" href="/" aria-label="Filsi OÜ avaleht">
      <Image src="/media/filsi-logo.png" alt="Filsi Elektritööd" width={177} height={57} unoptimized />
    </Link>
  );
}
