"use client";

import { useCallback, useEffect, useId, useState } from "react";
import { useRouter } from "next/navigation";
import type { ConfirmationResult, User } from "firebase/auth";
import { AuthMethodStep } from "@/components/onboarding/AuthMethodStep";
import { BirthDetailsStep } from "@/components/onboarding/BirthDetailsStep";
import { ChartRevealStep } from "@/components/onboarding/ChartRevealStep";
import { EmailAuthStep } from "@/components/onboarding/EmailAuthStep";
import { GeneratingStep } from "@/components/onboarding/GeneratingStep";
import { LanguageStep } from "@/components/onboarding/LanguageStep";
import { OtpStep } from "@/components/onboarding/OtpStep";
import { PhoneStep } from "@/components/onboarding/PhoneStep";
import { SplashStep } from "@/components/onboarding/SplashStep";
import {
  clearRecaptcha,
  sendPhoneOtp,
  signInWithEmail,
  signInWithGoogle,
  signUpWithEmail,
} from "@/lib/firebase/auth";
import {
  getFirebaseAuth,
  isFirebaseConfigured,
} from "@/lib/firebase/config";
import {
  getIncompleteOnboardingBirthDetails,
  saveUserBirthProfile,
} from "@/lib/firebase/users";
import { useUserProfile } from "@/hooks/useUserProfile";
import { useAuth } from "@/providers/AuthProvider";
import type {
  AuthMethod,
  BirthDetails,
  OnboardingStep,
} from "@/lib/types/onboarding";
import type { KundliGenerateResponse } from "@/lib/types/kundli";

function getAuthErrorMessage(error: unknown): string {
  if (!(error instanceof Error)) {
    return "Something went wrong. Please try again.";
  }

  const message = error.message;

  if (message.includes("auth/invalid-phone-number")) {
    return "That phone number looks invalid. Check and try again.";
  }

  if (message.includes("auth/too-many-requests")) {
    return "Too many attempts. Wait a moment and try again.";
  }

  if (message.includes("auth/invalid-verification-code")) {
    return "That code is incorrect. Check the SMS and try again.";
  }

  if (message.includes("auth/code-expired")) {
    return "That code has expired. Request a new OTP.";
  }

  if (message.includes("auth/email-already-in-use")) {
    return "That email is already registered. Try signing in instead.";
  }

  if (message.includes("auth/invalid-credential")) {
    return "Incorrect email or password. Please try again.";
  }

  if (message.includes("auth/weak-password")) {
    return "Password must be at least 6 characters.";
  }

  if (message.includes("auth/popup-closed-by-user")) {
    return "Google sign-in was cancelled.";
  }

  if (message.includes("auth/unauthorized-domain")) {
    return "This domain is not authorized for sign-in. Add it in Firebase Console.";
  }

  if (
    message.includes("permission-denied") ||
    message.includes("Missing or insufficient permissions")
  ) {
    return "Could not save your birth details. Refresh the page and try again. If it keeps failing, sign out and sign back in.";
  }

  if (message.includes("Birth place coordinates")) {
    return message;
  }

  return message.replace("Firebase: ", "").replace(/ \(auth\/.*\)\.?/, ".");
}

export function OnboardingFlow() {
  const router = useRouter();
  const { user: authedUser, isLoading: authLoading } = useAuth();
  const { profile, isLoading: profileLoading } = useUserProfile();
  const recaptchaContainerId = useId().replace(/:/g, "");
  const [step, setStep] = useState<OnboardingStep>("splash");
  const [language, setLanguage] = useState("en");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [confirmation, setConfirmation] = useState<ConfirmationResult | null>(
    null,
  );
  const [user, setUser] = useState<User | null>(null);
  const [birthDetails, setBirthDetails] = useState<BirthDetails | null>(null);
  const [kundliResult, setKundliResult] = useState<KundliGenerateResponse | null>(
    null,
  );
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string>();
  const [resumeChecked, setResumeChecked] = useState(false);

  useEffect(() => {
    return () => clearRecaptcha();
  }, []);

  useEffect(() => {
    if (authLoading || profileLoading) return;

    if (authedUser && profile?.onboardingComplete) {
      router.replace("/home");
      return;
    }

    if (resumeChecked) return;

    async function resumeIncompleteOnboarding() {
      if (!authedUser) {
        setResumeChecked(true);
        return;
      }

      let savedBirthDetails: BirthDetails | null = null;

      if (profile && profile.onboardingComplete === false) {
        savedBirthDetails = {
          name: profile.name,
          dateOfBirth: profile.dateOfBirth,
          timeOfBirth: profile.timeOfBirth,
          place: profile.birthPlace,
        };
        if (profile.language) {
          setLanguage(profile.language);
        }
      } else {
        savedBirthDetails = await getIncompleteOnboardingBirthDetails(
          authedUser.uid,
        );
      }

      if (savedBirthDetails) {
        setUser(authedUser);
        setBirthDetails(savedBirthDetails);
        setStep("generating");
      }

      setResumeChecked(true);
    }

    void resumeIncompleteOnboarding();
  }, [
    authLoading,
    authedUser,
    profile,
    profileLoading,
    resumeChecked,
    router,
  ]);

  const handleSplashContinue = useCallback(() => setStep("language"), []);
  const handleLanguageContinue = useCallback((selectedLanguage: string) => {
    setLanguage(selectedLanguage);
    setStep("auth");
  }, []);

  const handleKundliComplete = useCallback((result: KundliGenerateResponse) => {
    setKundliResult(result);
    setStep("chart");
  }, []);

  if (!isFirebaseConfigured()) {
    return (
      <div className="mx-auto flex min-h-dvh max-w-lg flex-col justify-center px-6 py-10">
        <p className="text-sm tracking-[0.2em] text-gold-dim uppercase">
          JyotiAI
        </p>
        <h1 className="mt-6 text-[30px] font-semibold text-cream">
          Firebase setup needed
        </h1>
        <p className="mt-4 text-base leading-relaxed text-muted">
          Copy <code className="text-cream">.env.example</code> to{" "}
          <code className="text-cream">.env.local</code> and add your Firebase
          web app keys for project{" "}
          <code className="text-cream">jyotiai-app</code>.
        </p>
      </div>
    );
  }

  function handleAuthComplete(nextUser: User) {
    setUser(nextUser);
    setError(undefined);
    setStep("birth");
  }

  function handleSelectAuthMethod(method: AuthMethod) {
    setError(undefined);

    if (method === "phone") {
      setStep("phone");
      return;
    }

    if (method === "email") {
      setStep("email");
      return;
    }

    void handleGoogleSignIn();
  }

  async function handleGoogleSignIn() {
    setIsLoading(true);
    setError(undefined);

    try {
      const credential = await signInWithGoogle();
      handleAuthComplete(credential.user);
    } catch (signInError) {
      setError(getAuthErrorMessage(signInError));
      setStep("auth");
    } finally {
      setIsLoading(false);
    }
  }

  async function handleEmailAuth(
    email: string,
    password: string,
    mode: "sign-in" | "sign-up",
  ) {
    setIsLoading(true);
    setError(undefined);

    try {
      const credential =
        mode === "sign-up"
          ? await signUpWithEmail(email, password)
          : await signInWithEmail(email, password);
      handleAuthComplete(credential.user);
    } catch (authError) {
      setError(getAuthErrorMessage(authError));
    } finally {
      setIsLoading(false);
    }
  }

  async function handleSendOtp(nextPhoneNumber: string) {
    setIsLoading(true);
    setError(undefined);

    try {
      const result = await sendPhoneOtp(nextPhoneNumber, recaptchaContainerId);
      setPhoneNumber(nextPhoneNumber);
      setConfirmation(result);
      setStep("otp");
    } catch (sendError) {
      setError(getAuthErrorMessage(sendError));
      clearRecaptcha();
    } finally {
      setIsLoading(false);
    }
  }

  async function handleVerifyOtp(otp: string) {
    if (!confirmation) {
      return;
    }

    setIsLoading(true);
    setError(undefined);

    try {
      const credential = await confirmation.confirm(otp);
      handleAuthComplete(credential.user);
    } catch (verifyError) {
      setError(getAuthErrorMessage(verifyError));
    } finally {
      setIsLoading(false);
    }
  }

  async function handleResendOtp() {
    await handleSendOtp(phoneNumber);
  }

  function handleChangeNumber() {
    setConfirmation(null);
    setPhoneNumber("");
    setError(undefined);
    clearRecaptcha();
    setStep("phone");
  }

  async function handleBirthSubmit(details: BirthDetails) {
    const activeUser = user ?? getFirebaseAuth().currentUser;
    if (!activeUser) {
      setError("Please sign in again.");
      setStep("auth");
      return;
    }

    setIsLoading(true);
    setError(undefined);

    try {
      const { connectFirebaseClient } = await import("@/lib/firebase/connect");
      await connectFirebaseClient();
      await saveUserBirthProfile(activeUser, details, language);
      setBirthDetails(details);
      setStep("generating");
    } catch (saveError) {
      console.error("Birth profile save failed:", saveError);
      setError(getAuthErrorMessage(saveError));
    } finally {
      setIsLoading(false);
    }
  }

  const waitingForResume =
    !resumeChecked && (authLoading || profileLoading || Boolean(authedUser));

  if (waitingForResume) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-ink text-sm text-muted">
        Loading…
      </div>
    );
  }

  if (step === "splash") {
    return <SplashStep onContinue={handleSplashContinue} />;
  }

  if (step === "language") {
    return <LanguageStep onContinue={handleLanguageContinue} />;
  }

  if (step === "auth") {
    return (
      <>
        <AuthMethodStep onSelect={handleSelectAuthMethod} />
        {isLoading && (
          <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/60 pb-10">
            <p className="rounded-pill border border-line bg-card px-4 py-2 text-sm text-cream">
              Opening Google sign-in…
            </p>
          </div>
        )}
        {error && (
          <div className="fixed inset-x-0 bottom-6 mx-auto max-w-lg px-6">
            <p className="rounded-card border border-saffron/40 bg-card px-4 py-3 text-sm text-danger">
              {error}
            </p>
          </div>
        )}
      </>
    );
  }

  if (step === "email") {
    return (
      <EmailAuthStep
        onSubmit={handleEmailAuth}
        onBack={() => {
          setError(undefined);
          setStep("auth");
        }}
        isLoading={isLoading}
        error={error}
      />
    );
  }

  if (step === "phone") {
    return (
      <PhoneStep
        onSendOtp={handleSendOtp}
        isLoading={isLoading}
        error={error}
        recaptchaContainerId={recaptchaContainerId}
        onBack={() => {
          setError(undefined);
          clearRecaptcha();
          setStep("auth");
        }}
      />
    );
  }

  if (step === "otp") {
    return (
      <OtpStep
        phoneNumber={phoneNumber}
        onVerify={handleVerifyOtp}
        onResend={handleResendOtp}
        onChangeNumber={handleChangeNumber}
        isLoading={isLoading}
        error={error}
      />
    );
  }

  if (step === "birth") {
    return (
      <BirthDetailsStep
        onSubmit={handleBirthSubmit}
        isLoading={isLoading}
        error={error}
      />
    );
  }

  if (step === "generating") {
    const activeUser = user ?? getFirebaseAuth().currentUser;
    if (!activeUser) {
      setStep("auth");
      return null;
    }

    return (
      <GeneratingStep
        user={activeUser}
        details={birthDetails}
        language={language}
        onComplete={handleKundliComplete}
      />
    );
  }

  if (step === "chart" && birthDetails && kundliResult) {
    return (
      <ChartRevealStep details={birthDetails} result={kundliResult} />
    );
  }

  return null;
}
