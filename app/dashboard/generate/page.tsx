import ModuleForm from "@/components/ModuleForm";
import { MODULES } from "@/lib/modules";

export default function Page() {
  return (
    <>
      <h1 className="page-title">{MODULES.generate.title}</h1>
      <p className="page-sub">{MODULES.generate.blurb}</p>
      <ModuleForm id="generate" />
    </>
  );
}
