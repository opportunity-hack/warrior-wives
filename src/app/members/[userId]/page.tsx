import UserVerifiedRoute from "@/components/UserVerifiedRoute";
import UserProfilePageClient from "./UserProfilePageClient";
import { SWRProvider } from "@/providers/swrProvider";

export default async function UserProfilePage({
  params: paramsPromise,
}: {
  params: Promise<{ userId: string }>;
}) {
  const params = await paramsPromise;
  return (
    <UserVerifiedRoute>
      <SWRProvider>
        <UserProfilePageClient params={params} />
      </SWRProvider>
    </UserVerifiedRoute>
  );
}
