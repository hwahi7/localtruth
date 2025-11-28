
"use client";

import { ClaimListItem } from "@/components/dashboard/claim-list-item";
import { StatCard } from "@/components/dashboard/stat-card";
import { useUser, useFirestore, useCollection, useMemoFirebase } from "@/firebase";
import type { Claim } from "@/lib/types";
import { useRouter } from "next/navigation";
import { useEffect, useMemo } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  FileText,
  Loader2,
  Shield,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useLanguage } from "@/context/language-context";
import { collection, orderBy, query } from "firebase/firestore";

export default function DashboardPage() {
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const firestore = useFirestore();
  const { t } = useLanguage();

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

  const stats = useMemo(() => {
    if (!displayClaims) {
      return {
        totalClaims: 0,
        verifiedFacts: 0,
        suspiciousElements: 0,
        credibilityScore: 0,
      };
    }
    const totalClaims = displayClaims.length;
    const verifiedFacts = displayClaims.filter(
      (claim) => claim.status === "Verified"
    ).length;
    const suspiciousElements = displayClaims.filter(
      (claim) => claim.status === "False"
    ).length;
    const totalScore = displayClaims.reduce(
      (acc, claim) => acc + claim.confidenceScore,
      0
    );
    const credibilityScore =
      totalClaims > 0 ? Math.round((totalScore / totalClaims) * 100) : 0;

    return {
      totalClaims,
      verifiedFacts,
      suspiciousElements,
      credibilityScore,
    };
  }, [displayClaims]);

  if (isUserLoading || !user || areClaimsLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8">
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Claims Detected"
          value={stats.totalClaims}
          icon={FileText}
          trend="+12%"
          trendColor="text-green-400"
        />
        <StatCard
          title="Verified Facts"
          value={stats.verifiedFacts}
          icon={CheckCircle2}
          trend="+8%"
          trendColor="text-green-400"
        />
        <StatCard
          title="Suspicious Elements"
          value={stats.suspiciousElements}
          icon={AlertTriangle}
          trend="-3%"
          trendColor="text-red-400"
        />
        <StatCard
          title="Credibility Score"
          value={`${stats.credibilityScore}%`}
          icon={Shield}
          trend="+5%"
          trendColor="text-green-400"
          progress={stats.credibilityScore}
        />
      </div>

      <Card className="border-primary/20 bg-card/80 backdrop-blur-sm">
        <CardHeader className="flex-row items-center justify-between">
          <CardTitle>Detailed Analysis</CardTitle>
          <Button variant="ghost" size="sm">
            View All
          </Button>
        </CardHeader>
        <CardContent className="space-y-4">
          {displayClaims && displayClaims.length > 0 ? (
            displayClaims.map((claim) => (
              <ClaimListItem key={claim.id} claim={claim} />
            ))
          ) : (
            <div className="text-center text-muted-foreground py-8">
              No claims detected yet.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
