"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import AdminManager from "@/components/AdminManager";
import { ArrowLeft } from "lucide-react";

export default function AdminPage() {
  const [isOpen] = useState(true);

  return (
    <div className="min-h-screen bg-[#F7F1E2] flex flex-col items-center justify-center p-4">
      <div className="max-w-md w-full text-center mb-6">
        <Link
          href="/"
          className="inline-flex items-center space-x-2 text-xs font-bold text-[#9A6B14] hover:text-[#111111] hover:underline mb-4"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Café 7 Home</span>
        </Link>
        <h1 className="font-serif text-2xl font-bold text-[#111111]">
          Café 7 Administrative Portal
        </h1>
        <p className="text-xs text-[#5B4F3B] mt-1">
          Edit menu items, create categories, update operating hours &amp; manage live offers.
        </p>
      </div>

      <AdminManager
        isOpen={isOpen}
        onClose={() => {
          if (typeof window !== "undefined") {
            window.location.href = "/";
          }
        }}
      />
    </div>
  );
}
