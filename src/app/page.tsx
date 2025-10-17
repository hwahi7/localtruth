
"use client";

import { ClaimList } from "@/components/dashboard/claim-list";
import { useUser } from "@/firebase";
import type { Claim } from "@/lib/types";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { mockClaims } from "@/lib/mock-claims";
import { useLanguage } from "@/context/language-context";


export default function DashboardPage() {
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const [displayClaims, setDisplayClaims] = useState<Claim[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { t } = useLanguage();

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push(`/login`);
    }
  }, [isUserLoading, user, router]);

  useEffect(() => {
    // We will directly use the mock claims for the dashboard display.
    setIsLoading(true);
    setDisplayClaims(mockClaims);
    setIsLoading(false);
  }, []);


  if (isUserLoading || !user) {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col gap-2">
        <h1 className="font-headline text-3xl font-bold tracking-tight">
          {t('DashboardPage.title')}
        </h1>
        <p className="text-muted-foreground">
          {t('DashboardPage.subtitle')}
        </p>
      </header>
      {isLoading ? (
        <div className="flex justify-center items-center h-64">
          <Loader2 className="h-8 w-8 animate-spin text-primary"/>
        </div>
      ) : (
       <ClaimList claims={displayClaims} />
      )}
    </div>
  );
}
