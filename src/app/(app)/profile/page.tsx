"use client";

import Link from "next/link";
import { signOut } from "firebase/auth";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import { Avatar } from "@/components/ui/Avatar";
import { ListRow } from "@/components/ui/ListRow";
import { getFirebaseAuth } from "@/lib/firebase/config";
import { useUserProfile } from "@/hooks/useUserProfile";

const LINKS = [
  { href: "/profile/edit", label: "Edit profile" },
  { href: "/charts", label: "Family Vault" },
  { href: "/profile/subscription", label: "Subscription" },
  { href: "/profile/settings", label: "Settings" },
  { href: "/profile/notifications", label: "Notifications" },
  { href: "/profile/help", label: "Help" },
  { href: "/profile/legal", label: "Legal" },
  { href: "/panel", label: "The Panel" },
];

export default function ProfilePage() {
  const router = useRouter();
  const { profile } = useUserProfile();

  async function handleLogout() {
    await signOut(getFirebaseAuth());
    router.replace("/onboarding");
  }

  return (
    <AppShell>
      <div className="mb-4 flex flex-col items-center text-center">
        <Avatar label={profile?.name ?? "You"} size="lg" className="mb-2" />
        <p className="text-sm font-semibold">{profile?.name ?? "Your profile"}</p>
        <p className="text-[10px] text-muted">
          {profile?.phoneNumber ?? profile?.email ?? "Signed in"}
        </p>
      </div>
      <div className="flex-1">
        {LINKS.map((link) => (
          <ListRow key={link.href} href={link.href} label={link.label} />
        ))}
        <ListRow label="Log out" onClick={() => void handleLogout()} danger />
      </div>
    </AppShell>
  );
}
