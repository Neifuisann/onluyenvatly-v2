import "./styles/landing.css";
import { PublicFooter } from "@/components/public-footer";
import { PublicHeader } from "@/components/public-header";
import { Closing, HowItWorks } from "@/features/landing/components/ending";
import { ExamFormat, Marking } from "@/features/landing/components/exam";
import { Hero } from "@/features/landing/components/hero";
import { Labs } from "@/features/landing/components/labs";
import { Race } from "@/features/landing/components/race";
import { Review } from "@/features/landing/components/review";
import { Theory } from "@/features/landing/components/theory";

/**
 * Public landing page (S8-01): a film run by the scroll. Static, no database;
 * the hero's question is its only client JavaScript, and every scene is
 * complete without scroll animations. All it shows is what the site does.
 */
export default function Home() {
  return (
    <>
      <PublicHeader />
      <main id="main" className="flex-1">
        <Hero />
        <ExamFormat />
        <Marking />
        <Review />
        <Labs />
        <Theory />
        <Race />
        <HowItWorks />
        <Closing />
      </main>
      <PublicFooter />
    </>
  );
}
