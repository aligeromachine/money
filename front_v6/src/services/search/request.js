import { postRequestCheck } from '../../utils/requests';
import { create_params, dateUtils } from '../../utils/func';
import { URL, CmdType } from '../const';

export const getSearchTable = async (offset, limit, form_data) => {
    // пикер держит Date: на сервер едет наивное московское время
    const range = {
        ...form_data,
        startDate: dateUtils.toMoscow(form_data.startDate),
        endDate: dateUtils.toMoscow(form_data.endDate),
    };
    const params = {
        command: CmdType.table,
        offset,
        limit,
        form_data: range,
    };
    const response = await postRequestCheck(URL.search, params);
    if (!response) return Promise.reject('Error response');
    return response;
};

export const deleteSearchRow = async pk => {
    const params = {
        command: CmdType.delete,
        pk,
    };
    await postRequestCheck(URL.search, params);
};

export const getSearchRow = async pk => {
    const params = {
        command: CmdType.row,
        pk,
    };
    const response = await postRequestCheck(URL.search, params);
    return response;
};

export const editSearchRow = async (pk, formData) => {
    const params = {
        command: CmdType.edit,
        pk,
        ...formData,
    };
    const response = await postRequestCheck(URL.search, params);
    if (!response) return Promise.reject('Error response');
    return response;
};
