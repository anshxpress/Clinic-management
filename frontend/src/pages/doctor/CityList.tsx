import React, { useState } from "react";
import CreateUpdateCities from "../../components/doctor/CreateUpdateCities";
import Cities from "../../components/doctor/Cities";

const CityList: React.FC = () => {
  const [view, setView] = useState<"history" | "create" | "edit">("history");
  const [currentCity, setCurrentCity] = useState<React.ComponentProps<typeof CreateUpdateCities>["city"] | null>(null);

  const handleCreate = () => {
    setView("create");
    setCurrentCity(null);
  };

  const handleEdit = (city: React.ComponentProps<typeof CreateUpdateCities>["city"]) => {
    setView("edit");
    setCurrentCity(city);
  };

  const handleBack = () => {
    setView("history");
    setCurrentCity(null);
  };

  return (
    <>
      {view === "history" && (
        <Cities onCreate={handleCreate} onEdit={handleEdit} />
      )}

      {(view === "create" || view === "edit") && (
        <CreateUpdateCities
          mode={view}
          city={currentCity ?? undefined}
          onBack={handleBack}
        />
      )}
    </>
  );
};

export default CityList;
