import type { Metadata } from "next";
import { HomeView } from "@/components/HomeView";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: {
    absolute: SITE.name,
  },
  description: SITE.description,
};

export default function HomePage() {
  return <HomeView />;
}
