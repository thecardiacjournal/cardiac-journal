import type { Metadata } from "next";
import { HomeView } from "@/components/HomeView";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: {
    absolute: SITE.name,
  },
  description: SITE.description,
  alternates: {
    canonical: "/home",
  },
};

export default function HomeAliasPage() {
  return <HomeView />;
}
