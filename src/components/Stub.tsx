import React, {useState, useEffect} from "react";
import apiClient from "../utils/apiClient";

const Stub = () => {
    const [stubData, setStubData] = useState(null);

    useEffect(() => {
        apiClient("/stub/", {}).then(res => {
            setStubData(res)
        }).catch(err => alert(err));

    }, []);

    return (
        <div data-testid="stubDataDisplay">
            <div className="card-header">
                <h1 className="display-1">Stub</h1>
            </div>
            <div className="card-body">
                <h2 className="display-6">
                    Data from <code>/stub/</code> endpoint
                </h2>
                <p>
                    The <code>/stub/</code> endpoint is protected by Authentication
                    Tokens, meaning that a user must be logged in & have their
                    authentication token present in the request header.
                </p>
                <p>
                    The API client in <code>src/utils/api-client</code> will automatically
                    detect if there's an access token in local storage, and attach it to
                    any requests.
                </p>
                <pre>{stubData && JSON.stringify(stubData, null, 2)}</pre>
            </div>
        </div>
    );
};

export default Stub;