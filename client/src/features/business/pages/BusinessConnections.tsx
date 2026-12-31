// src/features/business/pages/BusinessConnections.tsx
import { useState } from "react";

import Discoverbusinesses from "../components/Discoverbusinesses";
import Connectionrequests from "../components/Connectionrequests";

import "./businessconnection.css";

function BusinessConnections() {
  const [mountDiscover, setMountDiscover] = useState(true);

  return (
    <div className="overall-business-connections-container">
      <div className="business-connection-header">
        <ul>
          <li
            className={mountDiscover ? "is-active" : ""}
            onClick={() => setMountDiscover(true)}
          >
            Discover Businesses
          </li>
          <li
            className={!mountDiscover ? "is-active" : ""}
            onClick={() => setMountDiscover(false)}
          >
            Connection Requests
          </li>
        </ul>
      </div>

      <div className="renderd-busines-connection-components">
        {mountDiscover && <Discoverbusinesses />}
        {!mountDiscover && <Connectionrequests />}
      </div>
    </div>
  );
}

export default BusinessConnections;