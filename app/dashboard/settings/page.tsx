import KeyBox from "@/components/KeyBox";

export default function Settings() {
  return (
    <>
      <h1 className="page-title">API key</h1>
      <p className="page-sub">This app runs on your own free Gemini key, so you control your usage and nobody else pays for it.</p>
      <KeyBox />
    </>
  );
}
