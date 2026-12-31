import prisma from "@/prisma";
import { redirect } from "next/navigation";
import { isValidVerificationId, parseUserId } from "./validation";

async function fetchVerification(verificationId: string) {
  const response = await fetch(
    `https://services.sheerid.com/rest/v2/verification/${encodeURIComponent(verificationId)}`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    }
  );
  return response.json();
}

export async function GET(request: Request) {
  const url = request.url;
  const searchParams = new URL(url).searchParams;
  const userId = parseUserId(searchParams.get("userId"));
  const verificationId = searchParams.get("verificationId");

  if (userId === null || !isValidVerificationId(verificationId)) {
    return new Response("Invalid request", { status: 400 });
  }

  const verificationData = await fetchVerification(verificationId);
  const currentStep = verificationData.currentStep;

  const user = await prisma.user.findUnique({
    where: {
      id: userId,
    },
  });

  if (!user) {
    return new Response("User not found", { status: 404 });
  }

  if (user.manualVerified) {
    return redirect("../../");
  }

  if (user.sheerIdVerified) {
    return redirect("../../verification");
  }

  if (currentStep === "success") {
    await prisma.user.update({
      where: {
        id: userId,
      },
      data: {
        sheerIdVerificationId: verificationId,
        sheerIdVerified: true,
        manualVerified: true,
      },
    });
    return redirect("../../");
  } else if (currentStep === "error") {
    const systemErrorMessage = verificationData.systemErrorMessage;

    return redirect(
      "../../verification?error=" +
        encodeURIComponent(String(systemErrorMessage ?? ""))
    );
  } else {
    return redirect("../../verification");
  }
}

export async function POST(request: Request) {
  const data = await request.json().catch(() => null);
  const verificationId = data?.verificationId;

  if (!isValidVerificationId(verificationId)) {
    return new Response("Invalid request", { status: 400 });
  }

  const verificationData = await fetchVerification(verificationId);

  const currentStep = verificationData.currentStep;
  const redirectUrl = verificationData.redirectUrl;

  if (currentStep === "success") {
    // NOTE: this handler has no session auth and trusts the userId inside
    // the SheerID redirectUrl. That trust is only sound if the redirectUrl
    // was set by this app when the verification was created and SheerID
    // echoes it back unmodified. Adding session auth here could break the
    // SheerID callback flow, so it is documented in the PR for a follow-up
    // rather than changed blind. The userId is at least strictly numeric
    // now, and the verification state itself comes from SheerID, not the
    // caller.
    const redirectUrlSearchParams = new URLSearchParams(
      typeof redirectUrl === "string" ? redirectUrl : ""
    );
    const userId = parseUserId(redirectUrlSearchParams.get("userId"));

    if (userId === null) {
      return Response.json({ success: true });
    }

    await prisma.user.update({
      where: {
        id: userId,
      },
      data: {
        sheerIdVerificationId: verificationId,
        sheerIdVerified: true,
        manualVerified: true,
      },
    });
  }

  return Response.json({ success: true });
}
