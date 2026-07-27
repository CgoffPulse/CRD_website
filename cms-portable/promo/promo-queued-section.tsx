"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { PromoPopupConfig } from "../actions/promo-popup";
import { togglePromoForceGoLive } from "../actions/promo-popup";

interface PromoQueuedSectionProps {
  hasActiveEvents: boolean;
  promoPopup: PromoPopupConfig;
}

export function PromoQueuedSection({
  promoPopup,
  hasActiveEvents,
}: PromoQueuedSectionProps) {
  const router = useRouter();
  const [isPending, setIsPending] = useState(false);
  const isForceGoLive = promoPopup.forceGoLive;

  const handleForceGoLive = async () => {
    setIsPending(true);
    try {
      const result = await togglePromoForceGoLive(!isForceGoLive);
      if (result.success) {
        router.refresh();
      } else {
        toast.error(result.error || "Failed to toggle force go live");
      }
    } catch (_error) {
      toast.error("An error occurred while toggling force go live");
    } finally {
      setIsPending(false);
    }
  };

  const getForceGoLiveLabel = () => {
    if (isPending) {
      return "Updating...";
    }
    if (isForceGoLive) {
      return "Disable Force Go Live";
    }
    return "Force Go Live Now";
  };

  let reason = "";
  if (!promoPopup.enabled) {
    reason = "Promo popup is disabled";
  } else if (promoPopup.images.length === 0) {
    reason = "No promo images uploaded";
  } else if (hasActiveEvents && !isForceGoLive) {
    reason = "Active events are currently showing (events take priority)";
  }

  return (
    <Card className="border-yellow-500/50 bg-yellow-500/5">
      <CardHeader>
        <CardTitle>Queued Promo Popup</CardTitle>
        <CardDescription>{reason}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-muted-foreground text-sm">
              {isForceGoLive
                ? "Force Go Live is active - promo will show even if events are active"
                : "Promo popup is queued and will show when no events are active"}
            </p>
          </div>
          {promoPopup.enabled && promoPopup.images.length > 0 && (
            <Button
              className="cursor-pointer"
              disabled={isPending}
              onClick={handleForceGoLive}
              variant={isForceGoLive ? "default" : "secondary"}
            >
              {getForceGoLiveLabel()}
            </Button>
          )}
        </div>
        {isForceGoLive && (
          <p className="text-green-600 text-xs dark:text-green-400">
            ✓ Force Go Live Active - Promo popup will override event flyers
          </p>
        )}
      </CardContent>
    </Card>
  );
}
