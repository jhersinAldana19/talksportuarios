import { EncabezadoAdmin } from "@/components/admin/EncabezadoAdmin";
import { MenuConfiguracion } from "@/components/admin/MenuConfiguracion";

export default function LayoutConfiguracion({ children }: { children: React.ReactNode }) {
  return (
    <div>
      <EncabezadoAdmin titulo="Configuración" />
      <MenuConfiguracion />
      <div className="mt-6 min-w-0">{children}</div>
    </div>
  );
}
