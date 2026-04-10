import MapplsMap from "@/components/MapplsMap";

export default function Home() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-950">
      <main className="mx-auto flex min-h-screen max-w-6xl flex-col gap-10 px-6 py-12">
        <section className="rounded-4xl border border-slate-200 bg-white p-8 shadow-sm">
          <h1 className="text-4xl font-semibold tracking-tight">mappls-web-maps</h1>
          <p className="mt-4 max-w-3xl text-base leading-7 text-slate-600">
            A Next.js starter with Mappls map integration. Add your Mappls API key to
            `NEXT_PUBLIC_MAPPLS_API_KEY` and the map loads automatically in the app.
          </p>
        </section>

        <section>
          <MapplsMap />
        </section>
      </main>
    </div>
  );
}
