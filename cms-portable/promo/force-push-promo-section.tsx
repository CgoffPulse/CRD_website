"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { PromoPopupConfig } from "../actions/promo-popup";
import { forcePushPromo, togglePromoForceGoLive } from "../actions/promo-popup";

interface ForcePushPromoSectionProps {
  hasActiveEvents: boolean;
  promoPopup: PromoPopupConfig;
}

export function ForcePushPromoSection({
  promoPopup,
  hasActiveEvents,
}: ForcePushPromoSectionProps) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const handleForcePush = async () => {
    if (!promoPopup.enabled || promoPopup.images.length === 0) {
      toast.error(
        "Please enable the promo popup and add at least one image first."
      );
      return;
    }

    setIsLoading(true);
    try {
      const result = await forcePushPromo();
      if (result.success) {
        router.refresh();
      } else {
        toast.error(result.error || "Failed to force push promo");
      }
    } catch (_error) {
      toast.error("An error occurred while force pushing the promo");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDisableForcePush = async () => {
    setIsLoading(true);
    try {
      const result = await togglePromoForceGoLive(false);
      if (result.success) {
        router.refresh();
      } else {
        toast.error(result.error || "Failed to disable force push");
      }
    } catch (_error) {
      toast.error("An error occurred while disabling force push");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Force Push Promo</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-muted-foreground text-sm">
          Force push the promo popup to display immediately, overriding any
          active events.
        </p>
        {promoPopup.forceGoLive ? (
          <div className="space-y-2">
            <p className="font-medium text-green-600 text-sm dark:text-green-400">
              ✓ Promo is currently force-pushed and will display on the
              homepage.
            </p>
            <Button
              className="cursor-pointer"
              disabled={isLoading}
              onClick={handleDisableForcePush}
              variant="destructive"
            >
              {isLoading ? "Disabling..." : "Disable Force Push"}
            </Button>
          </div>
        ) : (
          <div className="space-y-2">
            {hasActiveEvents && (
              <p className="text-muted-foreground text-sm">
                Note: There are active events. Force pushing will override them.
              </p>
            )}
            <Button
              className="cursor-pointer"
              disabled={
                isLoading ||
                !promoPopup.enabled ||
                promoPopup.images.length === 0
              }
              onClick={handleForcePush}
            >
              {isLoading ? "Force Pushing..." : "Force Push Promo Now"}
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
