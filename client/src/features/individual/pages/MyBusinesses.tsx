// src/pages/MyBusinesses.tsx
import { useState } from "react";

import Businessesmenu from "../../../pages/newbusiness/Businessesmenu";
import BusinessStarter from "../../business/components/Businessstarter";

export default function MyBusinesses() {
  const [showStarter, setShowStarter] = useState(true);

  return (
    <section className="dash-page">
      {showStarter ? (
        <BusinessStarter onDone={() => setShowStarter(false)} />
      ) : (
        <Businessesmenu />
      )}
    </section>
  );
}