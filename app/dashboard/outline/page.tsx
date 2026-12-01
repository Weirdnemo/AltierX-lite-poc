import ModuleForm from "@/components/ModuleForm";
import { MODULES } from "@/lib/modules";

export default function Page() {
  return (
    <>
      <h1 className="page-title">{MODULES.outline.title}</h1>
      <p className="page-sub">{MODULES.outline.blurb}</p>
      <ModuleForm id="outline" />
    </>
  );
}
