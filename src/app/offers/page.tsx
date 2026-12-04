"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function OffersPage() {
  const router = useRouter();

  useEffect(() => {
    // Smoothly redirect to the integrated offers section on the main page
    router.replace("/#offers");
  }, [router]);

  return (
    <div className="min-h-screen bg-[#F6F4F0] flex flex-col items-center justify-center p-6 text-center">
      <div className="w-10 h-10 border-2 border-[#E85D2A] border-t-transparent rounded-full animate-spin mb-4" />
      <h2 className="font-serif text-xl font-bold text-[#171311]">Taking you to Today&apos;s Kitchen Drops...</h2>
      <p className="text-xs text-[#6E635C] mt-1 max-w-sm">
        Live Café 7 deals and weekday specials are highlighted directly on our home showcase.
      </p>
    </div>
  );
}
