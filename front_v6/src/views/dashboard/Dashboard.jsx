import { useState, useEffect } from 'react';
import { WdChart } from './WdChart';
import { WdProfit } from './WdProfit';
import { WdStat } from './WdStat';
import { WdBuy } from './WdBuy';
import { WdTopTable } from './WdTopTable';
import { getDash } from '../../services/dash/query';
import { DEFAUL_DASH } from './const';

export const Dashboard = () => {
    const [data, setData] = useState(DEFAUL_DASH);
    useEffect(() => {
        const fetchOptions = async () => {
            const response = await getDash();
            if (response) setData(response);
        };
        fetchOptions();
    }, []);

    return (
        <>
            <WdStat data={data.capital} card={data.cards} />
            <WdProfit data={data.profit} />
            <WdBuy data={data.buy} />
            <WdTopTable daily={data.daily} shop={data.shop} />
            <WdChart years={data.years} />
        </>
    );
};
