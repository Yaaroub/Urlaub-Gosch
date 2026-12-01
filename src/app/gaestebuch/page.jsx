import GuestbookView from "@/components/GuestbookView";
import { guestbookCount, guestbookPage, guestbookYears } from "@/lib/guestbook";
import { guestbookJsonLd, guestbookMetadata } from "./shared";

export const metadata = guestbookMetadata(1);

export default function GuestbookPage() {
  const data = guestbookPage(1);
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: guestbookJsonLd(data, guestbookCount()) }} />
      <GuestbookView {...data} years={guestbookYears()} />
    </>
  );
}
