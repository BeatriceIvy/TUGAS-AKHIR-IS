import StockTable from "@/components/StockTable";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-slate-50 dark:bg-slate-950 py-6">
      <StockTable endpoint="/items" />
    </main>
  );
}