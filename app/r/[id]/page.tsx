import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ReportActions } from "@/components/ReportActions";
import { Results } from "@/components/Results";
import { usd } from "@/lib/format";
import { loadReport } from "@/lib/server/loadReport";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const report = await loadReport((await params).id);
  if (!report) return { title: "Report not found" };
  const { verdict, annualSavings, current, optimised } = report.result;
  const title = verdict === "efficient" ? "This LLM setup is already efficient" : `${usd(annualSavings)} a year off this LLM bill`;
  const description = `${usd(current)} a month now, ${usd(optimised)} after changes. Check your own bill free, no login.`;
  return { title, description, openGraph: { title, description }, robots: { index: false } };
}

export default async function ReportPage({ params }: Props) {
  const { id } = await params;
  const report = await loadReport(id);
  if (!report) notFound();
  return (
    <main className="mx-auto max-w-5xl px-4 pb-10 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4 py-6">
        <h1 className="text-2xl font-bold">LLM cost report</h1>
        <Link href="/" className="btn">
          Check your own bill
        </Link>
      </div>
      <Results result={report.result}>
        <ReportActions source={{ reportId: id }} result={report.result} />
      </Results>
    </main>
  );
}
