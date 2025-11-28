
"use client";

import { ClaimListItem } from "@/components/dashboard/claim-list-item";
import { useUser, useFirestore, useCollection, useMemoFirebase } from "@/firebase";
import type { Claim } from "@/lib/types";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import {
  Loader2,
  Scan,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { collection, orderBy, query } from "firebase/firestore";

export default function ScanHistoryPage() {
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const firestore = useFirestore();

  const claimsQuery = useMemoFirebase(
    () => {
      if (!firestore) return null;
      return query(collection(firestore, "claims"), orderBy("detectionTimestamp", "desc"));
    },
    [firestore]
  );
  
  const { data: displayClaims, isLoading: areClaimsLoading } = useCollection<Claim>(claimsQuery);

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push(`/login`);
    }
  }, [isUserLoading, user, router]);


  if (isUserLoading || !user || areClaimsLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8">
        <header className="flex items-center gap-3">
            <Scan className="h-7 w-7" />
            <h1 className="font-headline text-3xl font-bold tracking-tight">
                Scan History
            </h1>
        </header>

      <Card className="border-primary/20 bg-card/80 backdrop-blur-sm">
        <CardHeader>
          <CardTitle>All Detected Claims</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {displayClaims && displayClaims.length > 0 ? (
            displayClaims.map((claim) => (
              <ClaimListItem key={claim.id} claim={claim} />
            ))
          ) : (
            <div className="text-center text-muted-foreground py-8">
              No claims have been scanned yet.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
