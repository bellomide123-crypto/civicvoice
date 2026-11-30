import { useEffect, useState } from "react";
import { DashboardLayout, type DashboardSection } from "./layouts/DashboardLayout";
import { DashboardPage } from "./pages/DashboardPage";
import { CitizenResourcesPage } from "./pages/CitizenResourcesPage";

function currentSection(): DashboardSection {
  return window.location.hash === "#resources" ? "resources" : "observations";
}

export default function App() {
  const [section, setSection] = useState<DashboardSection>(currentSection);

  useEffect(() => {
    const updateSection = () => setSection(currentSection());
    window.addEventListener("hashchange", updateSection);
    return () => window.removeEventListener("hashchange", updateSection);
  }, []);

  return (
    <DashboardLayout activeSection={section}>
      {section === "resources" ? <CitizenResourcesPage /> : <DashboardPage />}
    </DashboardLayout>
  );
}
