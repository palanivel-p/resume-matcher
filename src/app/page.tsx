import { Hero } from "@/components/Hero";
import { Preview } from "@/components/Preview";
import { Questions } from "@/components/Questions";
import { ResumeMatcher } from "@/components/ResumeMatcher";

export default function Home() {
  return (
    <main className="flex-1">
      <ResumeMatcher intro={<Hero />} preview={<Preview />} />
      <Questions />
    </main>
  );
}
