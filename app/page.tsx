// app/page.tsx
import Tabs from "../components/Tabs";
import RephrasedDescriptionsTab from "../components/RephrasedDescriptionsTab";
import AnalyzeImagesTab from "../components/AnalyzeImagesTab";
import MetaGeneratorTab from "../components/MetaGeneratorTab";

export default function HomePage() {
  const tabs = [
    { id: "rephrase", label: "Rephrased Descriptions", content: <RephrasedDescriptionsTab /> },
    { id: "analyze", label: "Analyze Product Images", content: <AnalyzeImagesTab /> },
    { id: "meta", label: "Generate Meta-Titles & Meta-Descriptions", content: <MetaGeneratorTab /> },
  ];

  return (
    <main className="mx-auto max-w-5xl px-6 pb-16">
      <header className="py-8">
        <h1 className="text-center text-4xl md:text-5xl font-black tracking-tight">Ollegib AI</h1>
      </header>

      <Tabs tabs={tabs} defaultTabId="rephrase" />
    </main>
  );
}