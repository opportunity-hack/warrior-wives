import UserVerifiedRoute from "@/components/UserVerifiedRoute";
import { SWRProvider } from "@/providers/swrProvider";
import EventPageClient from "./EventPageClient";

export default async function EventPage({
  params: paramsPromise,
}: {
  params: Promise<{ groupId: string; eventId: string }>;
}) {
  const params = await paramsPromise;
  return (
    <UserVerifiedRoute>
      <SWRProvider>
        <EventPageClient params={params} />
      </SWRProvider>
    </UserVerifiedRoute>
  );
}
