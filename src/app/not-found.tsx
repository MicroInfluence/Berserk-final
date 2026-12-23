import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-5 py-28 text-center">
      <span className="font-hud text-xs font-bold uppercase tracking-[0.2em] text-[#ffc300]">
        404 · Page Not Found
      </span>
      <h1 className="font-display mt-3 text-6xl text-white">OFF THE MAP</h1>
      <p className="mt-3 text-sm text-[#9fa3b0]">
        The page you requested does not exist or has been relocated.
      </p>
      <Link
        href="/"
        className="btn-esports font-hud mt-7 inline-block bg-[#ffc300] px-7 py-3.5 text-xs font-bold uppercase tracking-[0.14em] text-[#141006]"
      >
        Return Home
      </Link>
    </div>
  );
}
