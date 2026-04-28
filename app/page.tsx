import { DatasetSearchApp } from "@/components/DatasetSearchApp";

export default function Home() {
  return (
    <div className="flex flex-1 flex-col bg-zinc-50">
      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col px-5 py-14 sm:px-8 sm:py-20">
        <div className="mx-auto w-full max-w-2xl text-center">
          <p className="text-sm font-medium text-zinc-600">
            Kayak for datasets
          </p>
          <h1 className="mt-3 text-4xl font-semibold tracking-tight text-zinc-900 sm:text-5xl">
            Find any dataset, anywhere
          </h1>
          <p className="mt-4 text-base leading-7 text-zinc-600 sm:text-lg">
            Search Kaggle, Hugging Face, GitHub, data.gov, and more in one go.
          </p>
        </div>

        <div className="mx-auto mt-10 w-full max-w-[700px]">
          <DatasetSearchApp />
        </div>
      </main>

      <footer className="border-t border-zinc-200 bg-white">
        <div className="mx-auto flex w-full max-w-4xl items-center justify-between px-5 py-6 text-sm text-zinc-600 sm:px-8">
          <span>Built by Cohen</span>
          <a
            className="font-medium text-zinc-900 hover:underline"
            href="https://github.com/"
            target="_blank"
            rel="noopener noreferrer"
          >
            GitHub
          </a>
        </div>
      </footer>
    </div>
  );
}
