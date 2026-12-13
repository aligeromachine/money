import { apiClient } from '../../utils/requests';
import { URL, CmdType } from '../const';

export const getDash = async () => {
    const response = await apiClient.post(URL.dash, { command: CmdType.info });
    if (!response) return Promise.reject('Error response');
    return response;
};

// детализация ТОП-10: { day: 'yyyy-mm-dd' } или { shop: pk }
export const getDashRows = async params => {
    const response = await apiClient.post(URL.dash, { command: CmdType.table, ...params });
    if (!response) return Promise.reject('Error response');
    return response;
};
