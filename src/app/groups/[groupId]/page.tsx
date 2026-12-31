import UserVerifiedRoute from "@/components/UserVerifiedRoute";
import { SWRProvider } from "@/providers/swrProvider";
import GroupPageClient from "./GroupPageClient";

export default async function GroupPage({ params: paramsPromise }: { params: Promise<{ groupId: string }> }) {
  const params = await paramsPromise;
  return (
    <UserVerifiedRoute>
      <SWRProvider>
        <GroupPageClient params={params} />
      </SWRProvider>
    </UserVerifiedRoute>
  );
}
