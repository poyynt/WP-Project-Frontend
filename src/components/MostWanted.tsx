import apiClient from "../utils/apiClient";
import {useEffect, useState} from "react";
import Skeleton from "./SkeletonLayout";

type Suspect = {
    id: number;
    first_name: string;
    last_name: string;
    image: string;
    reward_price: string;
}

const MostWanted = () => {
    const [suspects, setSuspects] = useState<Suspect[]>([]);
    const [loading, setLoading] = useState(false);
    useEffect(() => {
        setLoading(true);
        apiClient("/cases/most_wanted", {
            method: "GET"
        }).then((response) => {
            setSuspects(response);
        }).catch((error) => {
            console.log("Error while getting most wanted suspects.", error);
        }).finally(() => {
            setLoading(false)
        })
    }, [])

    return (
        <>
            {suspects.length === 0  && !loading &&
                <div>
                    <p>خوشبختانه در حال حاضر مظنون تحت پیگیری شدیدی وجود ندارد. :)</p>
                </div>
            }
            {suspects.map((suspect) => (
                <div key={suspect.id}>
                    <img src={suspect.image} alt="عکس مظنون" />
                    <p>{suspect.first_name} {suspect.last_name}</p>
                    <p>در صورت ارائه‌ی هر گونه اطلاعات از این مظنون، پاداشی به مبلغ {suspect.reward_price} به شما تعلق خواهد گرفت.</p>
                </div>
            ))}
            {loading &&
                <div>
                    <Skeleton circle width="10em" height="10em" />
                    <Skeleton width="50%" />
                    <Skeleton width="100%" />
                </div>
            }
        </>
    )
}

export default MostWanted;