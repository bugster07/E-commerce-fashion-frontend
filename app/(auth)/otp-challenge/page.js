"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import PageShell from "../../../components/shared/PageShell";
import ApiForm from "../../../components/shared/ApiForm";
import { apiRequest, saveAuthSession } from "../../../lib/api";

export default function Page() {
  const router = useRouter();
  const [challengeId, setChallengeId] = useState("");

  const start = async (form) => {
    const data = await apiRequest("accounts/login/otp/", { method: "POST", body: form, authenticated: false });
    setChallengeId(data.challenge_id);
  };

  const verify = async ({ otp }) => {
    const session = await apiRequest("accounts/login/otp/verify/", { method: "POST", body: { challenge_id: challengeId, otp }, authenticated: false });
    saveAuthSession(session);
    router.push("/");
  };

  return (
    <PageShell title="Sign in with a code" intro="We email a one-time code after checking your password.">
      {challengeId ? (
        <ApiForm key="verify" fields={[["otp", "One-time code"]]} submitLabel="Verify and sign in" onSubmit={verify} />
      ) : (
        <ApiForm key="start" fields={[["email", "Email", "email"], ["password", "Password", "password"]]} submitLabel="Send code" onSubmit={start} />
      )}
    </PageShell>
  );
}
