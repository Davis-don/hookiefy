// src/pages/MyBusinesses.tsx
import { useState } from "react";

import BusinessStarter from "../../../pages/newbusiness/BusinessStarter";
import Businessesmenu from "../../../pages/newbusiness/Businessesmenu";

export default function MyBusinesses() {
  const [opened, setOpened] = useState(false);

  return (
    <section className="dash-page">
      {!opened ? (
        <BusinessStarter onStart={() => setOpened(true)} />
      ) : (
        <Businessesmenu />
      )}
    </section>
  );
}