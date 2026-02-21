import {useNavigate} from "react-router-dom";
import apiClient from "../utils/apiClient";
import {useEffect, useState} from "react";

const Home = () => {
    const [numEmployees, setNumEmployees] = useState(null);
    const [numSolvedCases, setnumSolvedCases] = useState(null);
    const [numActiveCases, setnumActiveCases] = useState(null);
    useEffect(() => {
        apiClient("/accounts/stats/num_employees", {
            method: "GET"
        }).then((response) => {
            setNumEmployees(response.count);
        }).catch((error) => {
            console.log("Error while getting employees stats", error);
        })
    }, [])
    useEffect(() => {
        apiClient("/cases/stats/num_solved", {
            method: "GET"
        }).then((response) => {
            setnumSolvedCases(response.count);
        }).catch((error) => {
            console.log("Error while getting solved cases stats", error);
        })
    }, [])
    useEffect(() => {
        apiClient("/cases/stats/num_active", {
            method: "GET"
        }).then((response) => {
            setnumActiveCases(response.count);
        }).catch((error) => {
            console.log("Error while getting active cases stats", error);
        })
    }, [])

    return (
        <>
            <section>
                <p>
                    تعداد کل پرونده‌های حل‌شده
                </p>
                <p>
                    {numSolvedCases}
                </p>
            </section>
            <section>
                <p>
                    تعداد کل کارمندان سازمان
                </p>
                <p>
                    {numEmployees}
                </p>
            </section>
            <section>
                <p>
                    تعداد پرونده‌های فعال
                </p>
                <p>
                    {numActiveCases}
                </p>
            </section>
        </>
    )
}

export default Home;