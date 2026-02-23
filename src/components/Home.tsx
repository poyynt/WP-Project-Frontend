import apiClient from "../utils/apiClient";
import {useEffect, useState} from "react";
import Skeleton from "./SkeletonLayout";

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
                {numSolvedCases !== null ?
                    <p>{numSolvedCases}</p>
                    : <Skeleton width="4em"/>}
            </section>
            <section>
                <p>
                    تعداد کل کارمندان سازمان
                </p>
                <p>
                    {numEmployees !== null ?
                        <p>{numEmployees}</p>
                        : <Skeleton width="4em"/>
                    }
                </p>
            </section>
            <section>
                <p>
                    تعداد پرونده‌های فعال
                </p>
                <p>
                    {numActiveCases !== null ?
                        <p>{numActiveCases}</p>
                        : <Skeleton width="4em"/>
                    }
                </p>
            </section>
        </>
    )
}

export default Home;