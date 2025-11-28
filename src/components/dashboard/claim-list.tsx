
"use client";

import type { Claim } from "@/lib/types";
import { ClaimListItem } from "./claim-list-item";

export function ClaimList({ claims }: { claims: Claim[] }) {
  return (
    <div className="space-y-4">
      {claims.map((claim) => (
        <ClaimListItem key={claim.id} claim={claim} />
      ))}
    </div>
  );
}
